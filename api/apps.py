from django.apps import AppConfig
import logging

logger = logging.getLogger(__name__)


class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'

    def ready(self):
        """Load ML model at Django startup so first request is fast and always available."""
        # Import here to avoid side-effects at module import time
        from .model_utils import get_model_manager
        manager = get_model_manager()
        logger.info("Preloading model at Django startup...")
        manager.load_model()

        # Run 3 warmup passes to compile model and optimize
        logger.info("Running model warmup passes (3 iterations)...")
        manager.warmup(runs=3)
        logger.info("Model preloaded and warmed up successfully!")
