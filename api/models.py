from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class Prediction(models.Model):
    """Store prediction results from the chicken disease classifier model."""
    
    DISEASE_CHOICES = [
        ('Healthy', 'Healthy'),
        ('Coccidiosis', 'Coccidiosis'),
        ('Newcastle', 'Newcastle'),
        ('Avian Influenza', 'Avian Influenza'),
        ('Mycoplasmosis', 'Mycoplasmosis'),
        ('Salmonellosis', 'Salmonellosis'),
    ]
    
    SEVERITY_CHOICES = [
        ('Low', 'Low'),
        ('Medium', 'Medium'),
        ('High', 'High'),
        ('Critical', 'Critical'),
    ]
    
    image = models.ImageField(upload_to='predictions/%Y/%m/%d/')
    predicted_disease = models.CharField(
        max_length=50,
        choices=DISEASE_CHOICES
    )
    confidence = models.FloatField(
        validators=[MinValueValidator(0.0), MaxValueValidator(1.0)]
    )
    severity = models.CharField(
        max_length=20,
        choices=SEVERITY_CHOICES,
        default='Low'
    )
    requires_urgent_attention = models.BooleanField(default=False)
    model_version = models.CharField(max_length=100, default='resnet50v2')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Predictions'
    
    def __str__(self):
        return f"{self.predicted_disease} - {self.confidence:.2%} ({self.created_at.date()})"
