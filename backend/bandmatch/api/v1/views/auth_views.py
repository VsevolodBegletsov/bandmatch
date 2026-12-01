from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework_jwt.settings import api_settings
from django.contrib.auth import get_user_model

from bandmatch.api.v1.models.user_models import Artist
from bandmatch.api.v1.models.profile_models import Profile, Instrument, Genre


class ObtainArtistJWTTokenView(APIView):
    permission_classes = []
    authentication_classes = []

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response(
                {'non_field_errors': ['Username and password are required']},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = Artist.objects.get(username=username)
        except Artist.DoesNotExist:
            return Response(
                {'non_field_errors': ['Unable to log in with provided credentials']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not user.check_password(password):
            return Response(
                {'non_field_errors': ['Unable to log in with provided credentials']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not user.is_active:
            return Response(
                {'non_field_errors': ['User account is disabled']},
                status=status.HTTP_400_BAD_REQUEST
            )

        jwt_payload_handler = api_settings.JWT_PAYLOAD_HANDLER
        jwt_encode_handler = api_settings.JWT_ENCODE_HANDLER

        payload = jwt_payload_handler(user)
        token = jwt_encode_handler(payload)

        return Response({
            'token': token,
            'user_id': user.pk,
            'username': user.username
        })


Artist = get_user_model()


def get_tokens_for_user(user):
    jwt_payload_handler = api_settings.JWT_PAYLOAD_HANDLER
    jwt_encode_handler = api_settings.JWT_ENCODE_HANDLER
    payload = jwt_payload_handler(user)
    token = jwt_encode_handler(payload)
    return {
        'refresh': token,
        'access': token,
    }


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data

        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        full_name = data.get('full_name')
        profile_type = data.get('profile_type', 'artist')
        bio = data.get('bio', '')
        experience = data.get('experience', '')
        skills = data.get('skills', '')
        location_lat = data.get('location_lat')
        location_lon = data.get('location_lon')
        instruments = data.get('instruments', [])
        genres = data.get('genres', [])

        errors = {}

        if not username:
            errors['username'] = 'Username is required'
        if not password:
            errors['password'] = 'Password is required'
        if not full_name:
            errors['full_name'] = 'Full name is required'
        if not profile_type:
            errors['profile_type'] = 'Profile type is required'

        if Artist.objects.filter(username=username).exists():
            errors['username'] = 'User with this username already exists'

        if errors:
            return Response({
                'success': False,
                'error': errors
            }, status=status.HTTP_400_BAD_REQUEST)

        user = Artist.objects.create_user(
            username=username,
            email=email or '',
            password=password,
        )

        profile = Profile.objects.create(
            artist_or_group=user,
            profile_type=profile_type,
            full_name=full_name,
            bio=bio,
            experience=experience,
            skills=skills,
            location_lat=location_lat,
            location_lon=location_lon,
        )

        if instruments:
            instrument_objs = []
            for name in instruments:
                obj, _ = Instrument.objects.get_or_create(name=name)
                instrument_objs.append(obj)
            profile.instruments.set(instrument_objs)

        if genres:
            genre_objs = []
            for name in genres:
                obj, _ = Genre.objects.get_or_create(name=name)
                genre_objs.append(obj)
            profile.genres.set(genre_objs)

        tokens = get_tokens_for_user(user)

        return Response({
            'success': True,
            'data': {
                'token': tokens['access'],
                'refresh': tokens['refresh'],
                'user': {
                    'id': str(user.pk),
                    'username': user.username,
                    'email': user.email,
                },
                'profile': {
                    'id': str(profile.pk),
                    'full_name': profile.full_name,
                    'profile_type': profile.profile_type,
                    'bio': profile.bio,
                    'instruments': [i.name for i in profile.instruments.all()],
                    'genres': [g.name for g in profile.genres.all()],
                    'location_lat': profile.location_lat,
                    'location_lon': profile.location_lon,
                    'created_at': profile.created_at.isoformat(),
                }
            }
        }, status=status.HTTP_201_CREATED)
