from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Create router and register viewsets
router = DefaultRouter()
router.register(r'predict', views.PredictionViewSet, basename='prediction')
router.register(r'assistant', views.AssistantViewSet, basename='assistant')

app_name = 'api'

urlpatterns = [
    path('', include(router.urls)),
    # Expose actions at top-level for frontend compatibility
    path('history/', views.PredictionViewSet.as_view({'get': 'history'}), name='history'),
    path('dashboard-summary/', views.PredictionViewSet.as_view({'get': 'dashboard_summary'}), name='dashboard-summary'),
    path('remote-monitor/', views.PredictionViewSet.as_view({'post': 'remote_monitor'}), name='remote-monitor'),
]
