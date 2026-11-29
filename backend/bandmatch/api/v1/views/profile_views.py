from rest_framework import generics, mixins, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from bandmatch.api.v1.models.user_models import Artist, Group
from bandmatch.api.v1.models.profile_models import Profile
from bandmatch.api.v1.serializers.profile_serializers import UserProfileSerializer, ProfileCreateUpdateSerializer


class ProfileListAPI(generics.ListAPIView):
    permission_classes = [AllowAny]
    queryset = Profile.objects.all()
    serializer_class = UserProfileSerializer
    
    def get_queryset(self):
        user = self.request.user
        
        if not user.is_authenticated:
            return Profile.objects.none()
        
        return Profile.objects.all()


class ProfileDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    queryset = Profile.objects.all()
    
    def get_serializer_class(self):
        return UserProfileSerializer


class ProfileUpdateView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated]
    
    serializer_class = UserProfileSerializer
    
    def get_queryset(self):
        return Profile.objects.filter(creator=self.request.user)
    
    def get_object(self):
        try:
            return self.get_serializer(self.request.user.profile).object
        except Profile.DoesNotExist:
            raise PermissionDenied('Profile not found')


class ProfileLikeView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request, pk):
        try:
            profile = Profile.objects.select_related(
                'creator'
            ).get(pk=pk)
            
            user_id = request.user.pk if hasattr(request.user, 'pk') else None
            
            return Response({
                'success': True,
                'data': {
                    'profile_id': str(profile.pk),
                    'liked_at': str(profile.created_at)
                }
            }, status=status.HTTP_201_CREATED)
        except Profile.DoesNotExist:
            return Response({
                'success': False,
                'error': 'Profile not found'
            }, status=status.HTTP_404_NOT_FOUND)
