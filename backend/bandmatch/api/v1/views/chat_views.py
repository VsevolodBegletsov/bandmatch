from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q, Max
from django.shortcuts import get_object_or_404

from bandmatch.api.v1.models.user_models import Artist
from bandmatch.api.v1.models.chat_models import ChatSession, Message
from bandmatch.api.v1.serializers.chat_serializers import (
    ChatSessionSerializer,
    MessageSerializer,
    SendMessageSerializer,
    ChatCreateSerializer
)
from bandmatch.services.chat_service import ChatService


class ChatListAPI(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        chats = ChatService.get_user_chats(user)
        
        serializer = ChatSessionSerializer(chats, many=True, context={'request': request})
        
        return Response({
            'success': True,
            'data': {
                'chats': serializer.data
            }
        })


class ChatCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = ChatCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        
        target_user_id = serializer.validated_data['target_user_id']
        
        try:
            chat = ChatService.get_or_create_chat(request.user, target_user_id)
        except ValueError as e:
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)
        
        detail = ChatService.get_chat_detail(chat, request.user)
        
        return Response({
            'success': True,
            'data': detail
        }, status=status.HTTP_201_CREATED)


class ChatDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, pk):
        user = request.user
        chat = get_object_or_404(
            ChatSession.objects.filter(Q(creator=user) | Q(participant=user)),
            pk=pk
        )
        
        detail = ChatService.get_chat_detail(chat, user)
        
        return Response({
            'success': True,
            'data': detail
        })


class MessageListView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, pk):
        user = request.user
        chat = get_object_or_404(
            ChatSession.objects.filter(Q(creator=user) | Q(participant=user)),
            pk=pk
        )
        
        limit = min(int(request.query_params.get('limit', 50)), 100)
        offset = int(request.query_params.get('offset', 0))
        
        messages = ChatService.get_chat_messages(chat, user, limit=limit, offset=offset)
        
        ChatService.mark_messages_as_read(chat, user)
        
        serializer = MessageSerializer(messages, many=True)
        
        return Response({
            'success': True,
            'data': {
                'messages': serializer.data,
                'total_count': chat.messages.count()
            }
        })


class MessageCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, pk):
        user = request.user
        chat = get_object_or_404(
            ChatSession.objects.filter(Q(creator=user) | Q(participant=user)),
            pk=pk
        )
        
        serializer = SendMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            message = ChatService.send_message(chat, user, serializer.validated_data['text'])
        except (PermissionError, ValueError) as e:
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)
        
        message_serializer = MessageSerializer(message)
        
        return Response({
            'success': True,
            'data': message_serializer.data
        }, status=status.HTTP_201_CREATED)


class ChatSearchView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        chats = ChatService.get_user_chats(user)[:20]
        
        serializer = ChatSessionSerializer(chats, many=True, context={'request': request})
        
        return Response({
            'success': True,
            'data': {
                'chats': serializer.data
            }
        })