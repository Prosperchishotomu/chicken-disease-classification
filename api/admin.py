from django.contrib import admin
from django.utils.html import format_html
from .models import Prediction


@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    """Admin interface for Prediction model."""
    
    list_display = [
        'id',
        'image_preview',
        'predicted_disease',
        'confidence_display',
        'severity_badge',
        'requires_urgent_attention',
        'created_at'
    ]
    list_filter = [
        'predicted_disease',
        'severity',
        'requires_urgent_attention',
        'created_at',
        'model_version'
    ]
    search_fields = ['predicted_disease', 'severity']
    readonly_fields = [
        'image_preview_large',
        'created_at',
        'updated_at',
        'confidence_display'
    ]
    fieldsets = (
        ('Image', {
            'fields': ('image', 'image_preview_large')
        }),
        ('Prediction Results', {
            'fields': (
                'predicted_disease',
                'confidence_display',
                'severity',
                'requires_urgent_attention'
            )
        }),
        ('Model Information', {
            'fields': ('model_version',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def image_preview(self, obj):
        """Show small image preview in list view."""
        if obj.image:
            return format_html(
                '<img src="{}" style="max-width: 50px; max-height: 50px; object-fit: cover; border-radius: 4px;" />',
                obj.image.url
            )
        return '-'
    image_preview.short_description = 'Image'
    
    def image_preview_large(self, obj):
        """Show larger image preview in detail view."""
        if obj.image:
            return format_html(
                '<img src="{}" style="max-width: 300px; max-height: 300px; object-fit: cover; border-radius: 8px;" />',
                obj.image.url
            )
        return 'No image'
    image_preview_large.short_description = 'Image Preview'
    
    def confidence_display(self, obj):
        """Display confidence as percentage."""
        return f"{obj.confidence:.2%}"
    confidence_display.short_description = 'Confidence'
    
    def severity_badge(self, obj):
        """Display severity with color-coded badge."""
        colors = {
            'Low': '#10b981',
            'Medium': '#f59e0b',
            'High': '#ef4444',
            'Critical': '#7c2d12',
        }
        color = colors.get(obj.severity, '#6b7280')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;">{}</span>',
            color,
            obj.severity
        )
    severity_badge.short_description = 'Severity'
