from django.db import models
from .user_models import Artist, Group


class Instrument(models.Model):
    name = models.CharField(max_length=100, unique=True)
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'instrument'
        verbose_name_plural = 'instruments'
    
    def __str__(self):
        return self.name


class Genre(models.Model):
    name = models.CharField(max_length=100, unique=True)
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'genre'
        verbose_name_plural = 'genres'
    
    def __str__(self):
        return self.name


class Profile(models.Model):
    ARTIST = 'artist'
    GROUP = 'group'
    
    artist_or_group = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='profiles')
    profile_type = models.CharField(max_length=10)
    
    full_name = models.CharField(max_length=255)
    bio = models.TextField(blank=True)
    instruments = models.ManyToManyField(Instrument, blank=True)
    genres = models.ManyToManyField(Genre, blank=True)
    city = models.CharField(max_length=100, blank=True)
    avatar = models.TextField(blank=True)
    favorite_bands = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        app_label = "bandmatch_app"
    
    def __str__(self):
        return f"{self.full_name} ({self.profile_type})"

