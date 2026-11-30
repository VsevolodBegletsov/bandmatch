from django.db import models
from .user_models import Artist


class ChatSession(models.Model):
    creator = models.ForeignKey(Artist, on_delete=models.CASCADE)
    
    created_at = models.DateTimeField(auto_now_add=True)
    last_message_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'chat session'
        verbose_name_plural = 'chat sessions'
    
    def __str__(self):
        return f"Chat with {self.creator}"


class Message(models.Model):
    chat_session = models.ForeignKey(ChatSession, on_delete=models.CASCADE)
    sender = models.ForeignKey(Artist, on_delete=models.CASCADE)
    text = models.TextField()
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'message'
        verbose_name_plural = 'messages'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Message from {self.sender} at {self.created_at}"
