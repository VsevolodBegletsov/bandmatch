from rest_framework import serializers
from bandmatch.api.v1.models.user_models import Artist, Group
from bandmatch.api.v1.models.profile_models import Profile, Instrument, Genre


class InstrumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Instrument
        fields = ['id', 'name']


class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = ['id', 'name']


class UserProfileSerializer(serializers.ModelSerializer):
    profile_type = serializers.ChoiceField(choices=['artist', 'group'])
    
    def to_representation(self, instance):
        return {
            'id': instance.pk,
            'full_name': instance.full_name,
            'bio': instance.bio,
            'instruments': [i.name for i in instance.instruments.all()],
            'genres': [g.name for g in instance.genres.all()],
            'location_lat': instance.location_lat,
            'location_lon': instance.location_lon,
            'created_at': instance.created_at.isoformat(),
            'profile_type': instance.profile_type
        }


class ProfileCreateUpdateSerializer(serializers.ModelSerializer):
    artist_or_group_id = serializers.CharField(required=True)
    
    class Meta:
        model = Profile
        fields = [
            'artist_or_group_id', 'profile_type', 'full_name', 'bio',
            'instruments', 'genres', 'experience', 'skills',
            'location_lat', 'location_lon'
        ]


class ProfileLikeSerializer(serializers.Serializer):
    user_id = serializers.CharField(required=True)
    profile_id = serializers.CharField(required=True)
