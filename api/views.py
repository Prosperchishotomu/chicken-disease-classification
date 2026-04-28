from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from django.db.models import Count, Avg, Q
from django.db.models.functions import TruncDate
import logging
import tempfile
import os
import urllib.request
import base64
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from datetime import timedelta

from .models import Prediction
from .serializers import PredictionSerializer, HistorySerializer
from .model_utils import get_model_manager
from .disease_info import enrich_prediction
from .qa_assistant import find_answer
from django.utils import timezone
from django.db import DatabaseError

logger = logging.getLogger(__name__)


def is_valid_remote_url(url):
    if not url or not isinstance(url, str):
        return False
    parsed = urlparse(url)
    return parsed.scheme in ('http', 'https') and bool(parsed.netloc)


def fetch_remote_image_bytes(image_url, timeout=30, retries=2):
    if not is_valid_remote_url(image_url):
        raise ValueError('Invalid remote image URL')

    headers = {
        'User-Agent': 'PoultryAI/1.0 (+https://example.com)',
        'Accept': 'image/*,*/*;q=0.8',
    }
    request_obj = urllib.request.Request(image_url, headers=headers)
    last_error = None

    for attempt in range(retries + 1):
        try:
            with urllib.request.urlopen(request_obj, timeout=timeout) as response:
                raw_bytes = response.read()
                if not raw_bytes:
                    raise ValueError('Remote image response contained no data')
                return raw_bytes
        except (HTTPError, URLError, TimeoutError, OSError) as err:
            last_error = err
            if attempt == retries:
                raise
            time.sleep(1 + attempt * 1.5)

    raise last_error


class PredictionViewSet(viewsets.ModelViewSet):
    """
    API endpoint for chicken disease predictions.
    
    Supports:
    - POST /api/predict/: Upload image and get prediction
    - GET /api/predict/: List all predictions
    - GET /api/predict/{id}/: Get specific prediction details
    - DELETE /api/predict/{id}/: Delete a prediction
    - GET /api/predict/history/: Get prediction history (paginated)
    - GET /api/dashboard-summary/: Get dashboard statistics
    """
    
    queryset = Prediction.objects.all()
    serializer_class = PredictionSerializer
    parser_classes = (MultiPartParser, FormParser)
    
    def get_serializer_context(self):
        """Add request context to serializer for building absolute URLs."""
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
    def create(self, request, *args, **kwargs):
        """
        Handle image upload and prediction.
        
        Expected request:
        - POST /api/predict/
        - Content-Type: multipart/form-data
        - Body: {'image': <image_file>}
        
        Response:
        - Returns prediction details including disease, confidence, and severity
        """
        try:
            # Validate image upload
            if 'image' not in request.FILES:
                return Response(
                    {'error': 'No image file provided'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            image_file = request.FILES['image']
            
            # Validate file type
            valid_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'}
            file_ext = os.path.splitext(image_file.name)[1].lower()
            
            if file_ext not in valid_extensions:
                return Response(
                    {'error': f'Invalid file type. Supported: {", ".join(valid_extensions)}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Validate file size (max 10MB)
            max_size = 10 * 1024 * 1024
            if image_file.size > max_size:
                return Response(
                    {'error': 'File size exceeds maximum allowed size (10MB)'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            logger.info(f"Processing image: {image_file.name} ({image_file.size} bytes)")
            
            # Read image into memory to avoid filesystem I/O
            image_bytes = image_file.read()
            try:
                # Reset file pointer so Django can save the uploaded file later
                try:
                    image_file.seek(0)
                except Exception:
                    pass

                # Get model manager and make prediction from in-memory bytes
                model_manager = get_model_manager()
                prediction_result = model_manager.predict(image_bytes)
                
                # Try to create prediction record in database; if DB/table missing,
                # fall back to returning an enriched in-memory response so the
                # frontend can still receive prediction results.
                try:
                    prediction = Prediction.objects.create(
                        image=image_file,
                        predicted_disease=prediction_result['disease'],
                        confidence=prediction_result['confidence'],
                        severity=prediction_result['severity'],
                        requires_urgent_attention=prediction_result['requires_urgent_attention'],
                        model_version='efficientnetb0_20260417'
                    )

                    logger.info(
                        f"Prediction saved: ID={prediction.id}, "
                        f"Disease={prediction_result['disease']}, "
                        f"Confidence={prediction_result['confidence']:.2%}"
                    )

                    # Return serialized prediction
                    serializer = self.get_serializer(prediction)
                    return Response(serializer.data, status=status.HTTP_201_CREATED)

                except DatabaseError as db_err:
                    logger.warning(f"Database error saving prediction: {db_err}. Falling back to in-memory response.")

                    # Save image to media storage so frontend can display it
                    try:
                        saved_path = default_storage.save(
                            os.path.join('predictions', image_file.name),
                            ContentFile(image_bytes)
                        )
                        image_url = request.build_absolute_uri(default_storage.url(saved_path))
                    except Exception:
                        image_url = None

                    # Enrich prediction with clinical info
                    enriched = enrich_prediction({
                        'disease': prediction_result['disease'],
                        'confidence': prediction_result['confidence'],
                        'severity': prediction_result['severity'],
                        'requires_urgent_attention': prediction_result['requires_urgent_attention'],
                    })

                    payload = {
                        'id': 0,
                        'image_url': image_url,
                        'predicted_disease': enriched.get('disease', enriched.get('predicted_disease')),
                        'confidence': enriched.get('confidence'),
                        'severity': enriched.get('severity'),
                        'requires_urgent_attention': enriched.get('requires_urgent_attention'),
                        'description': enriched.get('description', ''),
                        'prediction_note': enriched.get('prediction_note', ''),
                        'recommendations': enriched.get('recommendations', []),
                        'medical_advice': enriched.get('medical_advice', []),
                        'model_version': 'efficientnetb0_20260417',
                        'created_at': timezone.now(),
                    }

                    return Response(payload, status=status.HTTP_201_CREATED)
                
            finally:
                # Nothing to clean up when using in-memory bytes
                pass
        
        except Exception as e:
            logger.error(f"Prediction error: {str(e)}", exc_info=True)
            return Response(
                {'error': f'Prediction failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'], url_path='history')
    def history(self, request):
        """
        Get prediction history with pagination and filtering.
        
        Query parameters:
        - disease: Filter by disease name
        - severity: Filter by severity level
        - limit: Results per page (default: 20)
        """
        try:
            try:
                queryset = self.get_queryset()
            except DatabaseError:
                logger.warning("Database error fetching history; table may not exist")
                return Response([])
            
            # Filter by disease if provided
            disease = request.query_params.get('disease')
            if disease:
                queryset = queryset.filter(predicted_disease=disease)
            
            # Filter by severity if provided
            severity = request.query_params.get('severity')
            if severity:
                queryset = queryset.filter(severity=severity)
            
            # Get limit from query params
            try:
                limit = int(request.query_params.get('limit', 20))
                limit = min(limit, 100)  # Cap at 100 results
            except (ValueError, TypeError):
                limit = 20
            
            # Get paginated results
            try:
                paginated_queryset = list(queryset[:limit])
            except DatabaseError:
                logger.warning("Database error fetching paginated results")
                return Response([])
            
            # Serialize results
            if paginated_queryset:
                serializer = HistorySerializer(
                    paginated_queryset,
                    many=True,
                    context=self.get_serializer_context()
                )
                return Response(serializer.data)
            else:
                # Return empty array if no predictions
                return Response([])
        
        except Exception as e:
            logger.error(f"History retrieval error: {str(e)}", exc_info=True)
            # Return empty array on error for frontend compatibility
            return Response([])
    
    @action(detail=False, methods=['post'], url_path='remote-monitor')
    def remote_monitor(self, request):
        """Accept remote image data and return an immediate prediction response.

        Supports:
        - multipart/form-data upload with `image`
        - JSON with `base64_image`
        - JSON with `image_url`
        - optional metadata: `device_id`, `source`
        """
        try:
            image_bytes = None
            image_name = f'remote_{timezone.now().strftime("%Y%m%d%H%M%S")}.jpg'
            device_id = request.data.get('device_id', '').strip()
            source_name = request.data.get('source', '').strip()
            source_type = 'unknown'
            source_url = None

            if 'image' in request.FILES:
                image_file = request.FILES['image']
                image_bytes = image_file.read()
                image_name = image_file.name
                source_type = 'direct_upload'
            elif request.data.get('base64_image'):
                raw_data = request.data.get('base64_image')
                if isinstance(raw_data, str) and raw_data.startswith('data:'):
                    raw_data = raw_data.split(',')[1]
                try:
                    image_bytes = base64.b64decode(raw_data)
                except Exception as err:
                    logger.warning(f'Invalid base64 payload: {err}')
                    return Response(
                        {'error': 'Invalid base64 image payload.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                source_type = 'base64'
            elif request.data.get('image_url'):
                image_url = request.data.get('image_url').strip()
                source_url = image_url
                source_type = 'url'
                try:
                    image_bytes = fetch_remote_image_bytes(image_url)
                except Exception as url_err:
                    logger.error(f'Failed to fetch remote image URL: {url_err}')
                    return Response(
                        {'error': 'Unable to retrieve image from the provided URL.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                parsed = urlparse(image_url)
                file_name = os.path.basename(parsed.path)
                if file_name:
                    image_name = file_name
            else:
                return Response(
                    {'error': 'No image data provided. Send image file, base64_image, or image_url.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if not image_bytes:
                return Response(
                    {'error': 'Unable to decode image payload.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if not os.path.splitext(image_name)[1]:
                image_name = f'{image_name}.jpg'

            model_manager = get_model_manager()
            prediction_result = model_manager.predict(image_bytes)

            metadata = {
                'remote_source': source_name or 'unknown',
                'remote_device_id': device_id or None,
                'source_type': source_type,
                'source_url': source_url,
            }

            try:
                prediction = Prediction.objects.create(
                    image=ContentFile(image_bytes, name=image_name),
                    predicted_disease=prediction_result['disease'],
                    confidence=prediction_result['confidence'],
                    severity=prediction_result['severity'],
                    requires_urgent_attention=prediction_result['requires_urgent_attention'],
                    model_version='efficientnetb0_20260417'
                )
                serializer = self.get_serializer(prediction, context=self.get_serializer_context())
                response_data = serializer.data
                response_data.update(metadata)
                return Response(response_data, status=status.HTTP_201_CREATED)
            except DatabaseError as db_err:
                logger.warning(f'Database error saving remote prediction: {db_err}')
                enriched = enrich_prediction({
                    'disease': prediction_result['disease'],
                    'confidence': prediction_result['confidence'],
                    'severity': prediction_result['severity'],
                    'requires_urgent_attention': prediction_result['requires_urgent_attention'],
                })
                payload = {
                    'image_url': source_url,
                    'predicted_disease': enriched.get('disease'),
                    'confidence': enriched.get('confidence'),
                    'severity': enriched.get('severity'),
                    'requires_urgent_attention': enriched.get('requires_urgent_attention'),
                    'description': enriched.get('description', ''),
                    'prediction_note': enriched.get('prediction_note', ''),
                    'recommendations': enriched.get('recommendations', []),
                    'medical_advice': enriched.get('medical_advice', []),
                    'model_version': 'efficientnetb0_20260417',
                    'created_at': timezone.now(),
                    'stored': False,
                }
                payload.update(metadata)
                return Response(payload, status=status.HTTP_201_CREATED)
        except Exception as e:
            logger.error(f'Remote monitoring error: {str(e)}', exc_info=True)
            return Response(
                {'error': f'Remote monitoring failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'], url_path='remote-monitor/status')
    def remote_monitor_status(self, request):
        """Return remote monitor service readiness and model status."""
        try:
            manager = get_model_manager()
            status_payload = {
                'remote_monitor': 'available',
                'model_loaded': manager._model is not None,
                'timestamp': timezone.now(),
            }
            return Response(status_payload)
        except Exception as e:
            logger.error(f'Remote monitor status error: {str(e)}', exc_info=True)
            return Response(
                {'remote_monitor': 'unavailable', 'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['get'])
    def details(self, request, pk=None):
        """Get detailed information about a specific prediction."""
        try:
            prediction = self.get_object()
            serializer = self.get_serializer(prediction)
            return Response(serializer.data)
        except Exception as e:
            logger.error(f"Detail retrieval error: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'], url_path='dashboard-summary')
    def dashboard_summary(self, request):
        """
        Get comprehensive dashboard statistics.
        
        Returns:
        - total_cases: Total number of predictions
        - common_disease: Most frequently detected disease
        - avg_confidence: Average prediction confidence
        - disease_distribution: Distribution of diseases for charting
        - severity_distribution: Distribution of severity levels
        - critical_cases: Count of urgent cases
        - system_health: System uptime/health percentage
        - recent_history: Recent prediction records for dashboard table
        """
        # Build placeholder response for DB errors
        placeholder_response = {
            'total_cases': 0,
            'common_disease': 'N/A',
            'avg_confidence': 0,
            'disease_distribution': [],
            'severity_distribution': [],
            'critical_cases': 0,
            'system_health': 100.0,
            'recent_history': []
        }
        
        try:
            try:
                queryset = self.get_queryset()
                # Try to trigger a query to detect if table exists
                total_cases = queryset.count()
            except DatabaseError as db_err:
                logger.warning(f"Database error fetching predictions: {db_err}")
                return Response(placeholder_response)
            
            if total_cases == 0:
                return Response(placeholder_response)
            
            # Most common disease
            try:
                disease_counts = queryset.values('predicted_disease').annotate(
                    count=Count('id')
                ).order_by('-count')
                common_disease = disease_counts[0]['predicted_disease'] if disease_counts else 'N/A'
            except DatabaseError:
                disease_counts = []
                common_disease = 'N/A'
            
            # Average confidence
            try:
                avg_confidence = queryset.aggregate(
                    avg_conf=Avg('confidence')
                )['avg_conf'] or 0
                avg_confidence = round(avg_confidence * 100, 1)
            except DatabaseError:
                avg_confidence = 0
            
            # Disease distribution for chart (use 'value' key for Recharts compatibility)
            disease_distribution = [
                {
                    'name': item['predicted_disease'],
                    'value': item['count']
                }
                for item in disease_counts
            ]
            
            # Severity distribution
            try:
                severity_distribution = queryset.values('severity').annotate(
                    count=Count('id')
                ).order_by('-count')
                
                severity_data = [
                    {
                        'name': item['severity'],
                        'value': item['count']
                    }
                    for item in severity_distribution
                ]
            except DatabaseError:
                severity_data = []
            
            # Critical cases (urgent attention)
            try:
                critical_count = queryset.filter(
                    requires_urgent_attention=True
                ).count()
            except DatabaseError:
                critical_count = 0
            
            # Daily trend for the last 7 days
            try:
                end_date = timezone.now().date()
                start_date = end_date - timedelta(days=6)
                date_counts = queryset.filter(
                    created_at__date__gte=start_date
                ).annotate(
                    date=TruncDate('created_at')
                ).values('date').annotate(
                    count=Count('id')
                ).order_by('date')

                counts_by_date = {
                    item['date'].isoformat(): item['count']
                    for item in date_counts
                }
                daily_trends = [
                    {
                        'date': (start_date + timedelta(days=i)).strftime('%b %d'),
                        'count': counts_by_date.get((start_date + timedelta(days=i)).isoformat(), 0)
                    }
                    for i in range(7)
                ]
            except DatabaseError:
                daily_trends = []
            
            # Recent history for dashboard table
            try:
                recent_predictions = list(queryset.order_by('-created_at')[:10])
                recent_history_data = HistorySerializer(
                    recent_predictions,
                    many=True,
                    context=self.get_serializer_context()
                ).data
            except DatabaseError:
                recent_history_data = []
            
            # Derive a simple health metric from urgent case frequency
            try:
                system_health = round(max(0.0, min(100.0, 100.0 - (critical_count / total_cases) * 100.0)), 1)
            except Exception:
                system_health = 100.0

            return Response({
                'total_cases': total_cases,
                'common_disease': common_disease,
                'avg_confidence': avg_confidence,
                'disease_distribution': disease_distribution,
                'severity_distribution': severity_data,
                'critical_cases': critical_count,
                'system_health': system_health,
                'daily_trends': daily_trends,
                'recent_history': recent_history_data
            })
        
        except Exception as e:
            logger.error(f"Dashboard summary error: {str(e)}", exc_info=True)
            # Return placeholder on unexpected errors instead of 500
            return Response(placeholder_response)
    
    @action(detail=False, methods=['get'], url_path='warmup')
    def warmup(self, request):
        """
        Warm up the model by loading it into memory and running inference passes.
        
        This endpoint ensures the model is ready for fast inference on subsequent requests.
        - Loading: 30-60s (first time only)
        - Warmup passes: 2-5s per pass
        - Subsequent predictions: <2s
        
        Returns:
        - status: 'warming_up', 'ready', or 'error'
        - message: Human-readable status message
        - duration: Time taken to load and warmup (seconds)
        """
        try:
            import time
            start_time = time.time()
            
            logger.info("Warmup endpoint called - preloading and warming up model...")
            
            # Get model manager and force model load + warmup
            manager = get_model_manager()
            manager.load_model()
            manager.warmup(runs=3)

            duration = time.time() - start_time
            
            logger.info(f"Model warmup completed in {duration:.2f}s")
            
            return Response({
                'status': 'ready',
                'message': 'Model is ready for predictions',
                'duration': round(duration, 2),
                'note': 'First prediction will be fast (<2s). Subsequent predictions <1s.'
            })
        
        except Exception as e:
            logger.error(f"Warmup error: {str(e)}")
            return Response(
                {
                    'status': 'error',
                    'message': 'Failed to warm up model',
                    'error': str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


from rest_framework.views import APIView

class AssistantViewSet(viewsets.ViewSet):
    """
    API endpoint for Q&A assistant.
    
    Supports:
    - POST /api/assistant/ask/: Submit a poultry question and get an answer
    """
    
    @action(detail=False, methods=['post'], url_path='ask')
    def ask(self, request):
        """
        Answer a poultry-related question using the Q&A knowledge base.
        
        Expected request:
        - POST /api/assistant/ask/
        - Content-Type: application/json
        - Body: {'query': 'Your question here'}
        
        Response:
        - Returns question, answer, and status
        """
        try:
            query = request.data.get('query', '').strip()
            
            if not query:
                return Response(
                    {'error': 'Query is required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Find answer in knowledge base
            result = find_answer(query)
            
            logger.info(f"Assistant query: {query[:50]}... -> {result['question']}")
            
            return Response({
                'query': query,
                'question': result['question'],
                'answer': result['answer'],
                'status': 'success'
            }, status=status.HTTP_200_OK)
        
        except Exception as e:
            logger.error(f"Assistant error: {str(e)}", exc_info=True)
            return Response(
                {'error': 'Failed to process your question'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
