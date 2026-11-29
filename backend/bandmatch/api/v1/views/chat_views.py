from rest_framework import generics, mixins, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from bandmatch.api.v1.models.user_models import Artist, Group
from bandmatch.api.v1.models.chat_models import ChatSession, Message
from bandmatch.api.v1.serializers.chat_serializers import ChatSessionSerializer, MessageSerializer


class ChatListAPI(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        user = self.request.user
        
        if not hasattr(user, 'pk') or user.pk is None:
            return ChatSession.objects.none()
        
        return ChatSession.objects.filter(creator=user).order_by('-created_at')
    
    def get_serializer_class(self):
        return None
    
    def list(self, request, *args, **kwargs):
        chats = self.get_queryset()[:20]
        result = []
        for chat in chats:
            result.append({
                'id': str(chat.pk),
                'creator_id': str(chat.creator.pk) if hasattr(chat.creator, 'pk') else None,
                'created_at': str(chat.created_at),
                'last_message_at': str(chat.last_message_at) if chat.last_message_at else None,
            })
        return Response({
            'success': True,
            'data': {
                'chats': result
            }
        })


class ChatDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        user = self.request.user
        
        if not hasattr(user, 'pk') or user.pk is None:
            return ChatSession.objects.none()
        
        return ChatSession.objects.filter(creator=user)
    
    def get_serializer_class(self):
        return None
    
    def retrieve(self, request, *args, **kwargs):
        chat = self.get_object()
        if not hasattr(chat.creator, 'pk'):
            raise PermissionDenied('Invalid chat')
        
        # Fetch target user info
        try:
            target_user = chat.creator
        except AttributeError:
            return Response({
                'success': False,
                'error': 'Invalid chat'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        result = {
            'id': str(chat.pk),
            'creator_id': str(chat.creator.pk),
            'target_user': {
                'full_name': target_user.full_name,
                'bio': target_user.bio,
                'instruments': [i.name for i in target_user.profiles.first().instruments.all()[:10]] if hasattr(target_user, 'profiles') and target_user.profiles else [],
                'genres': [g.name for g in target_user.profiles.first().genres.all()[:5]] if hasattr(target_user, 'profiles') and target_user.profiles else []
            },
            'last_message_at': str(chat.last_message_at) if chat.last_message_at else None
        }
        return Response({
            'success': True,
            'data': result
        })


class MessageListView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def get(self, request, pk):
        session = ChatSession.objects.get(pk=pk)
        
        user = request.user
        if not hasattr(user, 'pk') or user.pk is None:
            return Response({
                'success': False,
                'error': 'Invalid user'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        messages = Message.objects.filter(
            Q(chat_session=session) & 
            Q(sender=user.pk)
        ).order_by('created_at')[:20]
        
        result = []
        for msg in messages:
            result.append({
                'id': str(msg.pk),
                'chat_session_id': str(msg.chat_session.pk),
                'sender_id': str(msg.sender.pk) if hasattr(msg.sender, 'pk') else None,
                'text': msg.text,
                'created_at': str(msg.created_at)
            })
        
        return Response({
            'success': True,
            'data': {
                'messages': result,
                'total_count': messages.count()
            }
        })


class MessageCreateView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request, pk):
        session = ChatSession.objects.get(pk=pk)
        
        if not hasattr(session.creator, 'pk'):
            return Response({
                'success': False,
                'error': 'Invalid chat'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        data = request.data
        sender_id = data.get('sender_id') or str(session.creator.pk)
        
        # Check if sender is in the chat
        if int(sender_id) != session.creator.pk:
            return Response({
                'success': False,
                'error': 'Not a participant of this chat'
            }, status=status.HTTP_403_FORBIDDEN)
        
        text = data.get('text')
        if not text:
            return Response({
                'success': False,
                'error': 'Message text is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Create message
        Message.objects.create(
            chat_session=session,
            sender=Artist.objects.get(pk=sender_id),
            text=text
        )
        
        session.last_message_at = True
        
        return Response({
            'success': True,
            'data': {
                'id': str(Message.objects.last().pk),
                'chat_session_id': str(session.pk),
                'sender_id': str(sender_id),
                'text': text,
                'created_at': str(Message.objects.last().created_at)
            }
        }, status=status.HTTP_201_CREATED)


class ChatSearchView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        user = request.user
        
        if not hasattr(user, 'pk') or user.pk is None:
            return Response({
                'success': False,
                'error': 'Invalid user'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        chats = ChatSession.objects.filter(creator=user).order_by('-created_at')[:20]
        
        result = []
        for chat in chats:
            target_user = chat.creator
            
            # Find last message to get timestamp and update last_message_at
            latest_msg = Message.objects.filter(chat_session=chat).order_by('-created_at').first()
            
            result.append({
                'id': str(chat.pk),
                'target_user': {
                    'full_name': target_user.full_name,
                },
                'last_message_at': str(latest_msg.created_at) if latest_msg else None
            })
        
        return Response({
            'success': True,
            'data': {
                'chats': result
            }
        })
