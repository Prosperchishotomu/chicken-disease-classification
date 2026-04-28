import os
import numpy as np
from pathlib import Path
import os
import io
import numpy as np
from pathlib import Path
from PIL import Image
import logging

logger = logging.getLogger(__name__)

# Get the project root directory
BASE_DIR = Path(__file__).resolve().parent.parent


class ModelManager:
    """Manages model loading and predictions for the chicken disease classifier."""

    _instance = None
    _model = None

    # Disease mapping from class indices (4-class EfficientNetB0 model)
    # Trained on: Coccidiosis, Healthy, Newcastle, Salmonellosis
    DISEASE_CLASSES = {
        0: 'Coccidiosis',
        1: 'Healthy',
        2: 'Newcastle',
        3: 'Salmonellosis',
    }

    # Severity mapping based on disease and confidence
    SEVERITY_MAP = {
        'Healthy': 'Low',
        'Coccidiosis': 'Medium',
        'Newcastle': 'High',
        'Salmonellosis': 'High',
    }

    # Diseases requiring urgent attention
    URGENT_DISEASES = {'Newcastle', 'Salmonellosis'}

    # Model input specifications
    IMG_SIZE = 224
    MODEL_PATH = os.path.join(BASE_DIR, 'chicken_classifier_20260417_114134.keras')

    def __new__(cls):
        """Implement singleton pattern to load model only once."""
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        """Initialize the model manager (lazy loading on first use)."""
        pass  # Model loads on first prediction, not on init

    def load_model(self):
        """Load the Keras model from disk."""
        if self._model is not None:
            logger.info("Model already loaded, skipping reload.")
            return

        if not os.path.exists(self.MODEL_PATH):
            raise FileNotFoundError(
                f"Model file not found at {self.MODEL_PATH}"
            )

        logger.info(f"Loading model from {self.MODEL_PATH}")

        try:
            from tensorflow import keras
        except (ImportError, RuntimeError) as e:
            logger.error(f"TensorFlow import error (protobuf issue): {str(e)}")
            raise

        from tensorflow.keras.applications import efficientnet
        import tensorflow as tf

        # Define a placeholder for custom loss function (not needed for inference)
        def focal_loss_fixed(y_true, y_pred):
            """Placeholder focal loss - only used during training"""
            return keras.losses.categorical_crossentropy(y_true, y_pred)

        # Custom objects for deserialization
        custom_objects = {
            'preprocess_input': efficientnet.preprocess_input,
            'focal_loss_fixed': focal_loss_fixed,
        }

        try:
            # Try loading with custom objects for Lambda layer and custom loss support
            self._model = keras.models.load_model(
                self.MODEL_PATH,
                custom_objects=custom_objects,
                safe_mode=False
            )
        except TypeError:
            # Fallback: try without safe_mode (older TensorFlow versions)
            self._model = keras.models.load_model(
                self.MODEL_PATH,
                custom_objects=custom_objects
            )

        logger.info("Model loaded successfully")

        # Log model info
        try:
            logger.info(f"Model input shape: {self._model.input_shape}")
            logger.info(f"Model output shape: {self._model.output_shape}")
        except Exception:
            # Some models may not expose input_shape/output_shape until built
            pass

    def preprocess_image(self, image_input):
        
        try:
            # Determine how to open the image_input
            if isinstance(image_input, (str, os.PathLike)):
                image_obj = Image.open(image_input).convert('RGB')
            elif isinstance(image_input, (bytes, bytearray)):
                image_obj = Image.open(io.BytesIO(image_input)).convert('RGB')
            else:
                # Assume file-like (has read())
                try:
                    image_bytes = image_input.read()
                    image_obj = Image.open(io.BytesIO(image_bytes)).convert('RGB')
                except Exception:
                    # Fallback: try opening directly
                    image_obj = Image.open(image_input).convert('RGB')

            # Resize to model input size
            image_obj = image_obj.resize((self.IMG_SIZE, self.IMG_SIZE), Image.Resampling.LANCZOS)

            # Convert to numpy array
            img_array = np.array(image_obj, dtype=np.float32)

            # Add batch dimension
            img_array = np.expand_dims(img_array, axis=0)

            # Apply EfficientNet preprocessing (expects values in [-1, 1] range)
            from tensorflow.keras.applications import efficientnet
            img_array = efficientnet.preprocess_input(img_array)

            return img_array

        except Exception as e:
            logger.error(f"Error preprocessing image: {str(e)}")
            raise

    def predict(self, image_input):
        
        try:
            import time
            predict_start = time.time()
            
            # Lazy load model on first prediction
            if self._model is None:
                logger.info("First prediction - loading model...")
                load_start = time.time()
                self.load_model()
                load_duration = time.time() - load_start
                logger.info(f"Model loaded in {load_duration:.2f}s")

            # Preprocess the image (supports in-memory inputs)
            preprocess_start = time.time()
            processed_image = self.preprocess_image(image_input)
            preprocess_duration = time.time() - preprocess_start
            logger.info(f"Image preprocessing completed in {preprocess_duration:.3f}s")

            # Make prediction
            inference_start = time.time()
            predictions = self._model.predict(processed_image, verbose=0)
            inference_duration = time.time() - inference_start
            logger.info(f"Model inference completed in {inference_duration:.3f}s")

            # Normalize predictions to a numpy array and handle unexpected shapes
            preds = np.asarray(predictions)
            if preds.ndim == 1:
                preds = preds.reshape(1, -1)

            if preds.shape[1] == 0:
                raise ValueError("Model returned empty prediction vector")

            class_scores = preds[0]

            
            model_class_count = class_scores.shape[0]
            if model_class_count < len(self.DISEASE_CLASSES):
                logger.warning(
                    "Model outputs %d classes but DISEASE_CLASSES defines %d; "
                    "mapping missing classes to 0.0",
                    model_class_count,
                    len(self.DISEASE_CLASSES)
                )

            # Get the predicted class index and confidence safely
            try:
                class_idx = int(np.argmax(class_scores))
                confidence = float(class_scores[class_idx])
                disease = self.DISEASE_CLASSES.get(class_idx, f'Class_{class_idx}')
                severity = self.SEVERITY_MAP.get(disease, 'Low')
                requires_urgent_attention = disease in self.URGENT_DISEASES
            except IndexError as ie:
                # Defensive fallback: if model output indexing fails, log and
                # build a safe default result using available scores.
                logger.warning(f"IndexError while mapping prediction: {ie}")
                class_idx = int(np.argmax(class_scores)) if class_scores.size > 0 else -1
                confidence = float(class_scores[class_idx]) if 0 <= class_idx < class_scores.size else 0.0
                disease = self.DISEASE_CLASSES.get(class_idx, 'Unknown')
                severity = self.SEVERITY_MAP.get(disease, 'Low')
                requires_urgent_attention = disease in self.URGENT_DISEASES

            
            class_probabilities = {}
            for i in range(model_class_count):
                name = self.DISEASE_CLASSES.get(i, f'Class_{i}')
                class_probabilities[name] = float(class_scores[i])

            # Add remaining named disease entries with zero probability
            for i in range(model_class_count, len(self.DISEASE_CLASSES)):
                if i in self.DISEASE_CLASSES:
                    class_probabilities[self.DISEASE_CLASSES[i]] = 0.0

            result = {
                'disease': disease,
                'confidence': confidence,
                'severity': severity,
                'requires_urgent_attention': requires_urgent_attention,
                'class_probabilities': class_probabilities
            }

            total_duration = time.time() - predict_start
            logger.info(
                f"Prediction completed: {disease} ({confidence:.2%}), "
                f"Severity: {severity}, Total time: {total_duration:.2f}s"
            )

            return result

        except Exception as e:
            logger.error(f"Error making prediction: {str(e)}")
            raise


    def warmup(self, runs=3):
        
        try:
            if self._model is None:
                self.load_model()

            logger.info(f"Starting model warmup with {runs} inference passes...")
            import time
            
            # Create a dummy input matching the model's expected shape
            dummy = np.random.rand(1, self.IMG_SIZE, self.IMG_SIZE, 3).astype(np.float32)
            
            # Apply EfficientNet preprocessing to dummy input
            from tensorflow.keras.applications import efficientnet
            dummy_preprocessed = efficientnet.preprocess_input(dummy.copy())
            
            for i in range(max(1, runs)):
                try:
                    start = time.time()
                    self._model.predict(dummy_preprocessed, verbose=0)
                    elapsed = time.time() - start
                    logger.info(f"Warmup pass {i+1}/{runs} completed in {elapsed:.2f}s")
                except Exception as e:
                    logger.warning(f"Warmup prediction {i+1} failed: {e}")

            logger.info("Model warmup completed - model is ready for fast inference")
        except Exception:
            logger.exception("Failed to warm up model")


def get_model_manager():
    """Factory function to get the model manager instance."""
    return ModelManager()
