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
                'city': profile.city,
                'avatar': profile.avatar,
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
        genres = request.query_params.getlist('genres') or ([request.query_params.get('genre')] if request.query_params.get('genre') else [])
        instruments = request.query_params.getlist('instruments') or ([request.query_params.get('instrument')] if request.query_params.get('instrument') else [])
        location_radius = float(request.query_params.get('location_radius', 0)) if request.query_params.get('location_radius') else 0
        
        queryset = Profile.objects.all()

        user_id = request.query_params.get('user_id')
        if user_id:
            queryset = queryset.exclude(artist_or_group_id=user_id)

        current_type = request.query_params.get('current_profile_type')
        if current_type == 'artist':
            queryset = queryset.filter(profile_type='group')
        elif current_type == 'group':
            queryset = queryset.filter(profile_type='artist')

        if user_id:
            from bandmatch.api.v1.models.feed_models import Like
            liked_ids = Like.objects.filter(user_id=user_id).values_list('profile_id', flat=True)
            queryset = queryset.exclude(id__in=liked_ids)

        if genres:
            queryset = queryset.filter(genres__name__in=genres)
        if instruments:
            queryset = queryset.filter(instruments__name__in=instruments)

        profile = queryset.order_by('?').first()
        if profile:
            data = {
                'id': str(profile.pk),
                'full_name': profile.full_name,
                'bio': profile.bio,
                'city': profile.city,
                'avatar': profile.avatar,
                'favorite_bands': profile.favorite_bands,
                'instruments': [i.name for i in profile.instruments.all()],
                'genres': [g.name for g in profile.genres.all()],
            }
            return Response({
                'success': True,
                'data': {
                    'next_musician': data,
                    'has_more': queryset.count() > 1
                }
            })
        return Response({
            'success': True,
            'data': {
                'next_musician': None,
                'has_more': False
            }
        })


class FeedActionView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        action = request.data.get('action')
        user_id = request.data.get('user_id')
        if action == 'like' and user_id:
            from bandmatch.api.v1.models.feed_models import Like
            from bandmatch.api.v1.models.profile_models import Profile
            from bandmatch.api.v1.models.chat_models import ChatSession
            try:
                Like.objects.get_or_create(user_id=user_id, profile_id=pk)
            except Exception:
                pass
            try:
                profile = Profile.objects.get(pk=pk)
                target_user = profile.artist_or_group
                current_profile = Profile.objects.filter(artist_or_group_id=user_id).first()
                if current_profile and Like.objects.filter(user=target_user, profile=current_profile).exists():
                    ChatSession.objects.get_or_create(creator_id=user_id, participant=target_user)
            except Exception:
                pass
        return Response({'success': True, 'data': {}})


class FeedResetView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        user_id = request.data.get('user_id')
        if user_id:
            from bandmatch.api.v1.models.feed_models import Like
            Like.objects.filter(user_id=user_id).delete()
        return Response({'success': True, 'data': {}})
