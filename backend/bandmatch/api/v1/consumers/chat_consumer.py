import json
import jwt
from urllib.parse import parse_qs
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.conf import settings
from bandmatch.api.v1.models.chat_models import ChatSession, Message
from bandmatch.api.v1.models.user_models import Artist


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Extract token from query string
        query_string = self.scope.get('query_string', b'').decode()
        query_params = parse_qs(query_string)
        token = query_params.get('token', [None])[0]
        
        if not token:
            await self.close(code=4001)
            return
        
        self.user = await self.get_user_from_token(token)
        if not self.user:
            await self.close(code=4001)
            return
        
        self.chat_id = self.scope['url_route']['kwargs']['chat_id']
        self.chat_group_name = f'chat_{self.chat_id}'
        
        has_access = await self.check_chat_access()
        if not has_access:
            await self.close(code=4003)
            return
        
        await self.channel_layer.group_add(
            self.chat_group_name,
            self.channel_name
        )
        await self.accept()
    
    async def disconnect(self, close_code):
        if hasattr(self, 'chat_group_name'):
            await self.channel_layer.group_discard(
                self.chat_group_name,
                self.channel_name
            )
    
    async def receive(self, text_data):
        data = json.loads(text_data)
        message_type = data.get('type')
        
        if message_type == 'message':
            text = data.get('text', '').strip()
            if text:
                message = await self.save_message(text)
                if message:
                    await self.channel_layer.group_send(
                        self.chat_group_name,
                        {
                            'type': 'chat_message',
                            'message': {
                                'id': message.id,
                                'chat_session': message.chat_session_id,
                                'sender_id': str(message.sender_id),
                                'sender_name': message.sender.username,
                                'text': message.text,
                                'created_at': message.created_at.isoformat(),
                                'is_read': message.is_read,
                            }
                        }
                    )
    
    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'message',
            'message': event['message']
        }))
    
    @database_sync_to_async
    def get_user_from_token(self, token):
        try:
            payload = jwt.decode(
                token,
                settings.SECRET_KEY,
                algorithms=['HS256']
            )
            user_id = payload.get('user_id')
            if not user_id:
                return None
            user = Artist.objects.get(pk=user_id)
            if not user.is_active:
                return None
            return user
        except (Artist.DoesNotExist, jwt.InvalidTokenError, Exception):
            return None
    
    @database_sync_to_async
    def check_chat_access(self):
        try:
            chat = ChatSession.objects.get(pk=self.chat_id)
            return chat.creator == self.user or chat.participant == self.user
        except ChatSession.DoesNotExist:
            return False
    
    @database_sync_to_async
    def save_message(self, text):
        try:
            chat = ChatSession.objects.get(pk=self.chat_id)
            message = Message.objects.create(
                chat_session=chat,
                sender=self.user,
                text=text
            )
            return message
        except ChatSession.DoesNotExist:
            return None