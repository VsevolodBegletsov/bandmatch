from django.db.models import Q, Max
from django.utils import timezone
from bandmatch.api.v1.models.user_models import Artist
from bandmatch.api.v1.models.chat_models import ChatSession, Message
from bandmatch.api.v1.models.profile_models import Profile


class ChatService:
    @staticmethod
    def get_or_create_chat(user, target_user_id):
        try:
            target_user = Artist.objects.get(pk=target_user_id)
        except Artist.DoesNotExist:
            raise ValueError("Target user not found")
        
        if user.pk == target_user.pk:
            raise ValueError("Cannot create chat with yourself")
        
        chat = ChatSession.objects.filter(
            Q(creator=user, participant=target_user) | Q(creator=target_user, participant=user)
        ).first()
        
        if not chat:
            chat = ChatSession.objects.create(
                creator=user,
                participant=target_user
            )
        
        return chat
    
    @staticmethod
    def get_user_chats(user):
        return ChatSession.objects.filter(
            Q(creator=user) | Q(participant=user)
        ).annotate(
            last_message_time=Max('messages__created_at')
        ).order_by('-last_message_time')
    
    @staticmethod
    def get_chat_messages(chat, user, limit=50, offset=0):
        if chat.creator != user and chat.participant != user:
            raise PermissionError("User is not a participant of this chat")
        
        messages = chat.messages.all().order_by('-created_at')[offset:offset + limit]
        return list(reversed(messages))
    
    @staticmethod
    def send_message(chat, user, text):
        if chat.creator != user and chat.participant != user:
            raise PermissionError("User is not a participant of this chat")
        
        message = Message.objects.create(
            chat_session=chat,
            sender=user,
            text=text
        )
        
        chat.last_message_at = timezone.now()
        chat.save(update_fields=['last_message_at'])
        
        return message
    
    @staticmethod
    def mark_messages_as_read(chat, user):
        chat.messages.filter(
            ~Q(sender=user),
            is_read=False
        ).update(is_read=True)
    
    @staticmethod
    def get_unread_count(user):
        chats = ChatSession.objects.filter(
            Q(creator=user) | Q(participant=user)
        )
        unread_count = 0
        for chat in chats:
            unread_count += chat.messages.filter(
                ~Q(sender=user),
                is_read=False
            ).count()
        return unread_count
    
    @staticmethod
    def get_chat_detail(chat, user):
        if chat.creator != user and chat.participant != user:
            raise PermissionError("User is not a participant of this chat")
        
        other_user = chat.get_other_participant(user)
        profile = other_user.profiles.first() if other_user else None
        
        last_message = chat.messages.order_by('-created_at').first()
        
        return {
            'id': str(chat.pk),
            'creator_id': str(chat.creator.pk),
            'participant_id': str(chat.participant.pk),
            'target_user': {
                'full_name': profile.full_name if profile else (other_user.get_full_name() or other_user.username),
                'bio': profile.bio if profile else '',
                'instruments': [i.name for i in profile.instruments.all()] if profile else [],
                'genres': [g.name for g in profile.genres.all()] if profile else [],
            },
            'last_message_at': str(last_message.created_at) if last_message else str(chat.created_at),
        }


class MessageService:
    @staticmethod
    def create_message(chat, sender, text):
        if not text or not text.strip():
            raise ValueError("Message text is required")
        
        if len(text) > 5000:
            raise ValueError("Message is too long (max 5000 characters)")
        
        return Message.objects.create(
            chat_session=chat,
            sender=sender,
            text=text.strip()
        )