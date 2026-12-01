from rest_framework import serializers
from django.contrib.auth import get_user_model
from bandmatch.api.v1.models.user_models import Artist, Group
from bandmatch.api.v1.models.profile_models import Profile, Instrument, Genre

Artist = get_user_model()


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
            'user_id': instance.artist_or_group_id,
            'full_name': instance.full_name,
            'bio': instance.bio,
            'instruments': [i.name for i in instance.instruments.all()],
            'genres': [g.name for g in instance.genres.all()],
            'city': instance.city,
            'avatar': instance.avatar,
            'favorite_bands': instance.favorite_bands,
            'created_at': instance.created_at.isoformat(),
            'profile_type': instance.profile_type
        }


class ProfileCreateUpdateSerializer(serializers.ModelSerializer):
    artist_or_group_id = serializers.CharField(required=False)
    profile_type = serializers.ChoiceField(choices=['artist', 'group'])

    class Meta:
        model = Profile
        fields = [
            'artist_or_group_id', 'profile_type', 'full_name', 'bio',
            'favorite_bands', 'avatar',
            'city'
        ]

    def validate_artist_or_group_id(self, value):
        try:
            return Artist.objects.get(pk=value)
        except Artist.DoesNotExist:
            raise serializers.ValidationError('Artist with this ID does not exist')

    def create(self, validated_data):
        artist = validated_data.pop('artist_or_group_id', None)
        profile_type = validated_data.pop('profile_type', 'artist')
        instruments = validated_data.pop('instruments', [])
        genres = validated_data.pop('genres', [])

        profile = Profile.objects.create(
            artist_or_group=artist,
            profile_type=profile_type,
            **validated_data
        )

        if instruments:
            objs=[]
            for name in instruments:
                obj,_=Instrument.objects.get_or_create(name=name)
                objs.append(obj)
            profile.instruments.set(objs)
        if genres:
            objs=[]
            for name in genres:
                obj,_=Genre.objects.get_or_create(name=name)
                objs.append(obj)
            profile.genres.set(objs)

        return profile

    def update(self, instance, validated_data):
        validated_data.pop('artist_or_group_id', None)
        profile_type = validated_data.pop('profile_type', instance.profile_type)
        instruments = validated_data.pop('instruments', None)
        genres = validated_data.pop('genres', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.profile_type = profile_type
        instance.save()

        if instruments is not None:
            objs=[]
            for name in instruments:
                obj,_=Instrument.objects.get_or_create(name=name)
                objs.append(obj)
            instance.instruments.set(objs)
        if genres is not None:
            objs=[]
            for name in genres:
                obj,_=Genre.objects.get_or_create(name=name)
                objs.append(obj)
            instance.genres.set(objs)

        return instance


class ProfileLikeSerializer(serializers.Serializer):
    user_id = serializers.CharField(required=True)
    profile_id = serializers.CharField(required=True)
