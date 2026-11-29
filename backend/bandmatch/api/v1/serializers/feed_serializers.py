from rest_framework import serializers


class ProfileCardSerializer(serializers.Serializer):
    id = serializers.CharField()
    full_name = serializers.CharField()
    bio = serializers.CharField(required=False, allow_blank=True)
    instruments = serializers.ListField(child=serializers.CharField())
    genres = serializers.ListField(child=serializers.CharField())
    location_lat = serializers.DecimalField(max_digits=10, decimal_places=6, required=False)
    location_lon = serializers.DecimalField(max_digits=10, decimal_places=6, required=False)
    is_liked = serializers.BooleanField()

