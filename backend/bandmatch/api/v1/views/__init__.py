from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.db.models import Q

from bandmatch.api.v1.models.user_models import Artist, Group
from bandmatch.api.v1.models.profile_models import Profile
from bandmatch.api.v1.models.feed_models import Like, Block
from bandmatch.api.v1.models.chat_models import ChatSession, Message

from bandmatch.api.v1.serializers.profile_serializers import UserProfileSerializer, ProfileCreateUpdateSerializer, ProfileLikeSerializer
from bandmatch.api.v1.serializers.feed_serializers import ProfileCardSerializer
from bandmatch.api.v1.serializers.chat_serializers import ChatSessionSerializer, MessageSerializer, SendMessageSerializer
