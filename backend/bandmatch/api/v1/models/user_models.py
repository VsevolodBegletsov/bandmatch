from django.contrib.auth.models import AbstractUser
from django.db import models


class Artist(AbstractUser):
    IS_GROUP = False
    
    groups = models.ManyToManyField(
        'auth.Group',
        verbose_name='groups',
        blank=True,
        help_text='The groups this user belongs to.',
        related_name='bandmatch_artist_set',
        related_query_name='bandmatch_artist',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        verbose_name='user permissions',
        blank=True,
        help_text='Specific permissions for this user.',
        related_name='bandmatch_artist_set',
        related_query_name='bandmatch_artist',
    )
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'artist'
        verbose_name_plural = 'artists'

    
class Group(Artist):
    IS_GROUP = True
    group_name = models.CharField(max_length=255, blank=True)
    
    class Meta:
        app_label = "bandmatch_app"
        verbose_name = 'group'
        verbose_name_plural = 'groups'

