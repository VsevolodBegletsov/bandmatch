from rest_framework import serializers
from bandmatch.api.v1.models.chat_models import ChatSession, Message


class ChatSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatSession
        fields = ['id', 'creator_id', 'created_at', 'last_message_at']


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['id', 'chat_session_id', 'sender_id', 'text', 'created_at']


class SendMessageSerializer(serializers.Serializer):
    sender_id = serializers.CharField(required=True)
    text = serializers.CharField()
