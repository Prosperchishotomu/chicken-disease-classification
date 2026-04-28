from rest_framework import serializers
from .models import Prediction
from .disease_info import get_disease_info


class PredictionSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    prediction_note = serializers.SerializerMethodField()
    recommendations = serializers.SerializerMethodField()
    medical_advice = serializers.SerializerMethodField()
    
    class Meta:
        model = Prediction
        fields = [
            'id',
            'image',
            'image_url',
            'predicted_disease',
            'confidence',
            'severity',
            'requires_urgent_attention',
            'description',
            'prediction_note',
            'recommendations',
            'medical_advice',
            'model_version',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'model_version']
    
    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image:
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return None
    
    def get_description(self, obj):
        """Get disease description from disease info database."""
        disease_info = get_disease_info(obj.predicted_disease)
        return disease_info.get('description', '')
    
    def get_prediction_note(self, obj):
        """Get clinician-style prediction note from disease info."""
        disease_info = get_disease_info(obj.predicted_disease)
        return disease_info.get('prediction_note', '')

    def get_recommendations(self, obj):
        """Get disease recommendations from disease info database."""
        disease_info = get_disease_info(obj.predicted_disease)
        return disease_info.get('recommendations', [])

    def get_medical_advice(self, obj):
        """Get severity-aware medical advice from disease info."""
        disease_info = get_disease_info(obj.predicted_disease)
        return disease_info.get('medical_advice', [])


class HistorySerializer(serializers.ModelSerializer):
    """Simplified serializer for history list view."""
    
    image = serializers.SerializerMethodField()
    urgent_attention = serializers.SerializerMethodField()
    confidence_score = serializers.SerializerMethodField()
    recommendation_text = serializers.SerializerMethodField()
    
    class Meta:
        model = Prediction
        fields = [
            'id',
            'image',
            'predicted_disease',
            'confidence',
            'confidence_score',
            'severity',
            'requires_urgent_attention',
            'urgent_attention',
            'created_at',
            'recommendation_text',
        ]
    
    def get_image(self, obj):
        """Get image URL for history view."""
        if obj.image:
            return obj.image.url  # Returns relative path like /media/predictions/...
        return None
    
    def get_urgent_attention(self, obj):
        """Alias for requires_urgent_attention for frontend compatibility."""
        return obj.requires_urgent_attention
    
    def get_confidence_score(self, obj):
        """Alias for confidence for frontend compatibility."""
        return obj.confidence
    
    def get_recommendation_text(self, obj):
        """Get disease recommendations for detail view."""
        from .disease_info import get_disease_info
        disease_info = get_disease_info(obj.predicted_disease)
        return disease_info.get('recommendations', [])
