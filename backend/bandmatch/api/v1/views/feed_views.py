from rest_framework import generics, mixins, permissions, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
import math
from bandmatch.api.v1.models.user_models import Artist, Group
from bandmatch.api.v1.models.profile_models import Profile


class FeedListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = Profile.objects.all()
    
    def get_queryset(self):
        user = self.request.user
        genres = self.request.query_params.getlist('genres')
        instruments = self.request.query_params.getlist('instruments')
        location_radius = float(self.request.query_params.get('location_radius', 0))
        sort_by = self.request.query_params.get('sort_by', 'random')
        
        queryset = Profile.objects.all()
        
        # Filter by genres (OR logic)
        if genres:
            queryset = queryset.filter(Q(genres__in=genres))
        
        # Filter by instruments (OR logic)
        if instruments:
            queryset = queryset.filter(instruments__name__in=instruments)
        
        # Distance-based filtering (using Haversine formula)
        if location_radius > 0:
            user_lat = float(float(self.request.query_params.get('user_lat', 55.75)))
            user_lon = float(float(self.request.query_params.get('user_lon', 37.61)))
            
            queryset = queryset.filter(
                Q(location_lat__range=[user_lat - location_radius / 111, user_lat + location_radius / 111]) &
                Q(location_lon__range=[user_lon - location_radius / 111, user_lon + location_radius / 111])
            )
        
        if sort_by == 'random':
            queryset = queryset.order_by('?')
        elif sort_by == 'recent':
            queryset = queryset.order_by('-created_at')
        
        return queryset
        
    def get(self, request):
        profiles = self.get_queryset()[:50]
        result = []
        for profile in profiles:
            profile_dict = {
                'id': str(profile.pk),
                'full_name': profile.full_name,
                'bio': profile.bio,
                'instruments': [i.name for i in profile.instruments.all()[:10]],
                'genres': [g.name for g in profile.genres.all()[:5]],
                'location_lat': str(profile.location_lat) if profile.location_lat else None,
                'location_lon': str(profile.location_lon) if profile.location_lon else None,
            }
            result.append(profile_dict)
        return Response({
            'success': True,
            'data': {
                'profiles': result,
                'total': profiles.count()
            }
        })


class FeedSearchView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        user = request.user
        genres = request.query_params.getlist('genres')
        instruments = request.query_params.getlist('instruments')
        location_radius = float(request.query_params.get('location_radius', 0)) if request.query_params.get('location_radius') else 0
        
        queryset = Profile.objects.all()
        
        # Filter by genres (OR logic)
        if genres:
            queryset = queryset.filter(genres__name__in=genres)
        
        # Filter by instruments (OR logic)
        if instruments:
            queryset = queryset.filter(instruments__name__in=instruments)
        
        return Response({
            'success': True,
            'data': {
                'profiles': [],
                'total': queryset.count()
            }
        })
