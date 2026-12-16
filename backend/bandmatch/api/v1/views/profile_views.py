from rest_framework import generics, mixins, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import PermissionDenied, NotFound
from bandmatch.api.v1.models.user_models import Artist, Group
from bandmatch.api.v1.models.profile_models import Profile
from bandmatch.api.v1.serializers.profile_serializers import UserProfileSerializer, ProfileCreateUpdateSerializer


class ProfileListAPI(generics.ListAPIView):
    permission_classes = [AllowAny]
    queryset = Profile.objects.all()
    serializer_class = UserProfileSerializer

    def get_queryset(self):
        return Profile.objects.all()

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'success': True,
            'data': {
                'profiles': serializer.data,
                'total': queryset.count()
            }
        })


class ProfileDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    queryset = Profile.objects.all()

    def get_serializer_class(self):
        return UserProfileSerializer

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({
            'success': True,
            'data': serializer.data
        })


class ProfileUpdateView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ProfileCreateUpdateSerializer

    def get_queryset(self):
        return Profile.objects.filter(artist_or_group=self.request.user)

    def get_object(self):
        try:
            return Profile.objects.get(artist_or_group=self.request.user)
        except Profile.DoesNotExist:
            raise PermissionDenied('Profile not found')

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        data = request.data.copy()
        instruments = data.pop('instruments', None)
        genres = data.pop('genres', None)
        serializer = self.get_serializer(instance, data=data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        if instruments is not None:
            from bandmatch.api.v1.models.profile_models import Instrument, Genre
            objs=[]
            for name in instruments:
                obj,_=Instrument.objects.get_or_create(name=name)
                objs.append(obj)
            instance.instruments.set(objs)
        if genres is not None:
            from bandmatch.api.v1.models.profile_models import Instrument, Genre
            objs=[]
            for name in genres:
                obj,_=Genre.objects.get_or_create(name=name)
                objs.append(obj)
            instance.genres.set(objs)
        return Response({
            'success': True,
            'data': serializer.data
        })


class ProfileCreateAPI(generics.CreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ProfileCreateUpdateSerializer

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        instruments = data.pop('instruments', [])
        genres = data.pop('genres', [])
        data['artist_or_group_id'] = request.user.pk
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        instance = serializer.instance
        if instruments:
            from bandmatch.api.v1.models.profile_models import Instrument, Genre
            objs=[]
            for name in instruments:
                obj,_=Instrument.objects.get_or_create(name=name)
                objs.append(obj)
            instance.instruments.set(objs)
        if genres:
            from bandmatch.api.v1.models.profile_models import Instrument, Genre
            objs=[]
            for name in genres:
                obj,_=Genre.objects.get_or_create(name=name)
                objs.append(obj)
            instance.genres.set(objs)
        headers = self.get_success_headers(serializer.data)
        return Response({
            'success': True,
            'data': serializer.data
        }, status=status.HTTP_201_CREATED, headers=headers)


class ProfileLikeView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        try:
            profile = Profile.objects.get(pk=pk)
        except Profile.DoesNotExist:
            return Response({
                'success': False,
                'error': 'Profile not found'
            }, status=status.HTTP_404_NOT_FOUND)

        user_id = request.user.pk if request.user.is_authenticated else request.data.get('user_id')
        if not user_id:
            return Response({
                'success': False,
                'error': 'Authentication or user_id is required'
            }, status=status.HTTP_400_BAD_REQUEST)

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

        from bandmatch.api.v1.models.feed_models import Like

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
