from django.db import models
from .user_models import Artist


class ChatSession(models.Model):
    creator = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='created_chats')
    participant = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='participated_chats')
    
    created_at = models.DateTimeField(auto_now_add=True)
    last_message_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'chat session'
        verbose_name_plural = 'chat sessions'
        unique_together = ('creator', 'participant')
    
    def __str__(self):
        return f"Chat between {self.creator} and {self.participant}"
    
    def get_other_participant(self, user):
        return self.participant if self.creator == user else self.creator


class Message(models.Model):
    chat_session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(Artist, on_delete=models.CASCADE)
    text = models.TextField()
    
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'message'
        verbose_name_plural = 'messages'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Message from {self.sender} at {self.created_at}"
