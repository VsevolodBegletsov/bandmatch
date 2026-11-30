from django.db import models
from .user_models import Artist
from .profile_models import Profile


class FeedResult(models.Model):
    artist_or_group = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='feed_results')
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'feed result'
        verbose_name_plural = 'feed results'
    
    def __str__(self):
        return f"Feed result for {self.artist_or_group}"


class Like(models.Model):
    user = models.ForeignKey(Artist, on_delete=models.CASCADE)
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        app_label = "bandmatch_app"
        unique_together = ('user', 'profile')
        verbose_name = 'like'
        verbose_name_plural = 'likes'
    
    def __str__(self):
        return f"Like from {self.user} for {self.profile}"


class Block(models.Model):
    user = models.ForeignKey(Artist, on_delete=models.CASCADE)
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        app_label = "bandmatch_app"
        unique_together = ('user', 'profile')
        verbose_name = 'block'
        verbose_name_plural = 'blocks'
    
    def __str__(self):
        return f"Block from {self.user} for {self.profile}"

