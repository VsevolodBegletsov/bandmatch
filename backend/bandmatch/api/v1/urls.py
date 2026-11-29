from django.urls import path
from bandmatch.api.v1.views.profile_views import ProfileListAPI, ProfileDetailView, ProfileUpdateView, ProfileLikeView
from bandmatch.api.v1.views.feed_views import FeedListView, FeedSearchView
from bandmatch.api.v1.views.chat_views import ChatListAPI, ChatCreateView, ChatDetailView, MessageListView, MessageCreateView, ChatSearchView

urlpatterns = [
    path('profiles/', ProfileListAPI.as_view(), name='profile-list'),
    path('profiles/<int:pk>/', ProfileDetailView.as_view(), name='profile-detail'),
    path('profiles/<int:pk>/update/', ProfileUpdateView.as_view(), name='profile-update'),
    path('profiles/<int:pk>/like/', ProfileLikeView.as_view(), name='profile-like'),
    path('feed/', FeedListView.as_view(), name='feed-list'),
    path('feed/search/', FeedSearchView.as_view(), name='feed-search'),
    path('chats/', ChatListAPI.as_view(), name='chat-list'),
    path('chats/create/', ChatCreateView.as_view(), name='chat-create'),
    path('chats/<int:pk>/', ChatDetailView.as_view(), name='chat-detail'),
    path('chats/<int:pk>/messages/', MessageListView.as_view(), name='message-list'),
    path('chats/<int:pk>/messages/create/', MessageCreateView.as_view(), name='message-create'),
    path('chats/search/', ChatSearchView.as_view(), name='chat-search'),
]
