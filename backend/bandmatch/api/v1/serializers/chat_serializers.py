from rest_framework import serializers
from bandmatch.api.v1.models.chat_models import ChatSession, Message
from bandmatch.api.v1.models.profile_models import Profile
from bandmatch.api.v1.models.user_models import Artist


class ProfileMinimalSerializer(serializers.ModelSerializer):
    instruments = serializers.SerializerMethodField()
    genres = serializers.SerializerMethodField()
    
    class Meta:
        model = Profile
        fields = ['full_name', 'bio', 'instruments', 'genres']
    
    def get_instruments(self, obj):
        return [i.name for i in obj.instruments.all()]
    
    def get_genres(self, obj):
        return [g.name for g in obj.genres.all()]


class ChatSessionSerializer(serializers.ModelSerializer):
    target_user = serializers.SerializerMethodField()
    last_message_at = serializers.DateTimeField()
    
    class Meta:
        model = ChatSession
        fields = ['id', 'creator', 'participant', 'target_user', 'created_at', 'last_message_at']
    
    def get_target_user(self, obj):
        request_user = self.context.get('request').user if self.context.get('request') else None
        if not request_user:
            return None
        
        other_user = obj.get_other_participant(request_user)
        if not other_user:
            return None
        
        profile = other_user.profiles.first()
        if profile:
            return ProfileMinimalSerializer(profile, context=self.context).data
        
        return {
            'full_name': other_user.get_full_name() or other_user.username,
            'bio': '',
            'instruments': [],
            'genres': []
        }


class MessageSerializer(serializers.ModelSerializer):
    sender_id = serializers.CharField(source='sender.pk', read_only=True)
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    
    class Meta:
        model = Message
        fields = ['id', 'chat_session', 'sender_id', 'sender_name', 'text', 'created_at', 'is_read']
        read_only_fields = ['id', 'chat_session', 'sender_id', 'sender_name', 'created_at', 'is_read']


class SendMessageSerializer(serializers.Serializer):
    text = serializers.CharField(required=True)
    
    def validate_text(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Message text is required")
        if len(value) > 5000:
            raise serializers.ValidationError("Message is too long (max 5000 characters)")
        return value.strip()


class ChatCreateSerializer(serializers.Serializer):
    target_user_id = serializers.IntegerField(required=True)
    
    def validate_target_user_id(self, value):
        request = self.context.get('request')
        if request and request.user.pk == value:
            raise serializers.ValidationError("Cannot create chat with yourself")
        return value