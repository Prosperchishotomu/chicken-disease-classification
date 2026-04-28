from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

@require_http_methods(["GET"])
def root_view(request):
    """Root endpoint - shows system status and available endpoints."""
    return JsonResponse({
        'status': 'running',
        'message': 'Chicken Disease Classification System',
        'version': '1.0',
        'endpoints': {
            'admin': '/admin/',
            'api': '/api/',
            'predict': '/api/predict/',
            'history': '/api/predict/history/',
            'dashboard': '/api/predict/dashboard-summary/',
        },
        'documentation': {
            'readme': 'See README.md in project root',
            'api_docs': 'See API_TESTING.md for endpoint examples',
            'backend_setup': 'See BACKEND_SETUP.md for deployment',
        }
    })

urlpatterns = [
    path('', root_view, name='root'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
