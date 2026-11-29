from django.contrib import admin
from django.urls import path, include
from bandmatch.api.v1.views.auth_views import ObtainArtistJWTTokenView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/', include('bandmatch.api.v1.urls')),
    path('api/auth/token/', ObtainArtistJWTTokenView.as_view(), name='obtain-jwt-token'),
]
