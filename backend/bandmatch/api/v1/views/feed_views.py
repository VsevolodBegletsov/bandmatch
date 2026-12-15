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
        user_id = request.user.pk if request.user.is_authenticated else None
        liked_ids = set()
        if user_id is not None:
            from bandmatch.api.v1.models.feed_models import Like
            liked_ids = set(Like.objects.filter(user_id=user_id).values_list('profile_id', flat=True))
        result = []
        for profile in profiles:
            profile_dict = {
                'id': str(profile.pk),
                'user_id': str(profile.artist_or_group_id),
                'full_name': profile.full_name,
                'bio': profile.bio,
                'instruments': [i.name for i in profile.instruments.all()[:10]],
                'genres': [g.name for g in profile.genres.all()[:5]],
                'city': profile.city,
                'avatar': profile.avatar,
                'profile_type': profile.profile_type,
                'is_liked': profile.pk in liked_ids,
                'liked_at': None,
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
    """Like / skip a profile.

    ``POST /api/v1/feed/<id>/show/`` supports ``action: "like"`` (or ``"skip"``)
    and returns the match state. It is kept as the entry point used by the feed
    page; ``POST /api/v1/profiles/<id>/like/`` provides the same behavior.
    """

    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        from bandmatch.api.v1.models.feed_models import Like
        from bandmatch.api.v1.models.profile_models import Profile

        action = (request.data.get('action') or 'like').lower()
        if action not in ('like', 'skip'):
            return Response(
                {'success': False, 'error': 'Action must be "like" or "skip"'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            profile = Profile.objects.get(pk=pk)
        except Profile.DoesNotExist:
            return Response({'success': False, 'error': 'Profile not found'}, status=status.HTTP_404_NOT_FOUND)

        user_id = request.data.get('user_id') or (request.user.pk if request.user.is_authenticated else None)
        if not user_id:
            return Response(
                {'success': False, 'error': 'user_id is required'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if action == 'skip':
            return Response({'success': True, 'data': {'profile_id': str(profile.pk), 'action': 'skip'}})

        # Self-like is not allowed: a user cannot like their own profile.
        try:
            is_self_like = int(user_id) == profile.artist_or_group_id
        except (TypeError, ValueError):
            is_self_like = False
        if is_self_like:
            return Response({
                'success': False,
                'error': 'You cannot like your own profile'
            }, status=status.HTTP_400_BAD_REQUEST)

        like, created = Like.objects.get_or_create(user_id=user_id, profile=profile)

        target_user = profile.artist_or_group
        my_profile = Profile.objects.filter(artist_or_group_id=user_id).first()
        matched = bool(
            my_profile
            and Like.objects.filter(user=target_user, profile=my_profile).exists()
        )

        return Response({
            'success': True,
            'data': {
                'profile_id': str(profile.pk),
                'liked_at': like.created_at.isoformat(),
                'is_new_like': created,
                'match_status': 'matched' if matched else 'not_matched',
                'matched': matched,
            }
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class FeedResetView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        user_id = request.data.get('user_id')
        if user_id:
            from bandmatch.api.v1.models.feed_models import Like
            Like.objects.filter(user_id=user_id).delete()
        return Response({'success': True, 'data': {}})


class FeedLikedProfilesView(APIView):
    """Profiles liked by the current user (one-way likes, not only matches)."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from bandmatch.api.v1.models.feed_models import Like
        likes = Like.objects.filter(user=request.user).select_related('profile__artist_or_group')
        profile_ids = [like.profile_id for like in likes]

        profiles = {profile.pk: profile for profile in Profile.objects.filter(pk__in=profile_ids)}
        liked_at = {like.profile_id: like.created_at for like in likes}

        data = []
        for profile_id in profile_ids:
            profile = profiles.get(profile_id)
            if profile is None:
                continue
            data.append(liked_profile_data(profile, liked_at.get(profile_id)))

        return Response({
            'success': True,
            'data': {
                'profiles': data[:50],
                'total': len(data),
            }
        })


class FeedIncomingLikesView(APIView):
    """Profiles of users who liked the current user (incoming likes, not only matches)."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from bandmatch.api.v1.models.feed_models import Like

        # Each like on a profile that belongs to the current user is an incoming like.
        incoming = (
            Like.objects.filter(profile__artist_or_group=request.user)
            .order_by('-created_at')
        )
        user_ids = list({like.user_id for like in incoming})
        profiles = {
            profile.artist_or_group_id: profile
            for profile in Profile.objects.filter(artist_or_group_id__in=user_ids)
        }
        liked_at = {like.user_id: like.created_at for like in incoming}

        data = []
        for user_id in user_ids:
            profile = profiles.get(user_id)
            if profile is None:
                continue
            data.append(liked_profile_data(profile, liked_at.get(user_id)))

        return Response({
            'success': True,
            'data': {
                'profiles': data[:50],
                'total': len(data),
            }
        })


class FeedMutualProfilesView(APIView):
    """Profiles that liked the current user and that the user liked (matches)."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from bandmatch.api.v1.models.feed_models import Like

        liked_by_you = dict(
            Like.objects.filter(user=request.user).values_list('profile_id', 'created_at')
        )

        # Owners (users) who liked the current user, mapped to the profile they own
        owners_who_liked_you = set(
            Like.objects.filter(profile__artist_or_group=request.user)
            .values_list('user_id', flat=True)
        )

        # A match is a profile P owned by one of those owners that the user liked
        mutual_ids = {
            profile_id
            for profile_id in liked_by_you
            if Profile.objects.filter(pk=profile_id, artist_or_group_id__in=owners_who_liked_you).exists()
        }

        profiles = {profile.pk: profile for profile in Profile.objects.filter(pk__in=mutual_ids)}
        data = [
            liked_profile_data(profiles[pid], liked_at=liked_by_you.get(pid))
            for pid in mutual_ids if pid in profiles
        ]
        data.sort(key=lambda item: item['liked_at'] or '', reverse=True)

        return Response({
            'success': True,
            'data': {
                'profiles': data[:50],
                'total': len(data),
            }
        })


def liked_profile_data(profile, liked_at=None, is_liked=True):
    """Shared card payload for the feed and the like-based lists."""
    return {
        'id': str(profile.pk),
        'user_id': str(profile.artist_or_group_id),
        'full_name': profile.full_name,
        'bio': profile.bio,
        'city': profile.city,
        'profile_type': profile.profile_type,
        'instruments': [i.name for i in profile.instruments.all()],
        'genres': [g.name for g in profile.genres.all()],
        'avatar': profile.avatar,
        'is_liked': is_liked if is_liked is not None else False,
        'liked_at': liked_at.isoformat() if liked_at else None,
    }
