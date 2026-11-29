from django.contrib import admin
from bandmatch.api.v1.models.user_models import Artist, Group
from bandmatch.api.v1.models.profile_models import Profile, Instrument, Genre
from bandmatch.api.v1.models.feed_models import FeedResult, Like, Block
from bandmatch.api.v1.models.chat_models import ChatSession, Message


@admin.register(Artist)
class ArtistAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'IS_GROUP']
    search_fields = ['username', 'email']


@admin.register(Group)
class GroupAdmin(admin.ModelAdmin):
    list_display = ['group_name', 'IS_GROUP']
    search_fields = ['group_name']


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'profile_type', 'created_at']
    search_fields = ['full_name', 'bio']
    list_filter = ['profile_type']


@admin.register(Instrument)
class InstrumentAdmin(admin.ModelAdmin):
    list_display = ['name']
    search_fields = ['name']


@admin.register(Genre)
class GenreAdmin(admin.ModelAdmin):
    list_display = ['name']
    search_fields = ['name']


@admin.register(FeedResult)
class FeedResultAdmin(admin.ModelAdmin):
    list_display = ['artist_or_group', 'created_at']


@admin.register(Like)
class LikeAdmin(admin.ModelAdmin):
    list_display = ['user', 'profile', 'created_at']


@admin.register(Block)
class BlockAdmin(admin.ModelAdmin):
    list_display = ['user', 'profile', 'created_at']


@admin.register(ChatSession)
class ChatSessionAdmin(admin.ModelAdmin):
    list_display = ['creator', 'created_at', 'last_message_at']


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ['sender', 'chat_session', 'created_at']
    search_fields = ['text']

