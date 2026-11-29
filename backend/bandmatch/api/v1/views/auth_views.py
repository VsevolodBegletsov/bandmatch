from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_jwt.settings import api_settings
from bandmatch.api.v1.models.user_models import Artist


class ObtainArtistJWTTokenView(APIView):
    permission_classes = []
    authentication_classes = []
    
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        if not username or not password:
            return Response(
                {'non_field_errors': ['Username and password are required']},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = Artist.objects.get(username=username)
        except Artist.DoesNotExist:
            return Response(
                {'non_field_errors': ['Unable to log in with provided credentials']},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not user.check_password(password):
            return Response(
                {'non_field_errors': ['Unable to log in with provided credentials']},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not user.is_active:
            return Response(
                {'non_field_errors': ['User account is disabled']},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        jwt_payload_handler = api_settings.JWT_PAYLOAD_HANDLER
        jwt_encode_handler = api_settings.JWT_ENCODE_HANDLER
        
        payload = jwt_payload_handler(user)
        token = jwt_encode_handler(payload)
        
        return Response({
            'token': token,
            'user_id': user.pk,
            'username': user.username
        })