from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import JSONParser
from django.db.models import Q
from .models import Musician, Swipe
from .serializers import MusicianSerializer
import json
import uuid

class FeedSearchView(APIView):
    authentication_classes = []
    permission_classes = []
    parser_classes = [JSONParser]

    def get(self, request):
        genre = request.query_params.get('genre')
        instrument = request.query_params.get('instrument')
        has_repbase_raw = request.query_params.get('has_repbase', 'false').lower()

        # Initial queryset excluding swiped
        swiped_ids = Swipe.objects.values_list('target_musician_id', flat=True)
        qs = Musician.objects.exclude(id__in=list(swiped_ids))
        musicians = list(qs)

        filtered_list = []
        for m in musicians:
            # Filter by genre
            if genre:
                m_genres_lower = [str(g).lower() for g in m.genres]
                if isinstance(genre, list):
                    if not any(g_req.strip().lower() in m_genres_lower for g_req in genre if g_req):
                        continue
                else:
                    if genre.strip().lower() not in m_genres_lower:
                        continue

            # Filter by instrument
            if instrument:
                m_instruments_lower = [str(i).lower() for i in m.instruments]
                if isinstance(instrument, list):
                    if not any(i_req.strip().lower() in m_instruments_lower for i_req in instrument if i_req):
                        continue
                else:
                    if instrument.strip().lower() not in m_instruments_lower:
                        continue

            # Filter by has_repbase
            if has_repbase_raw == 'true':
                if not m.has_repbase:
                    continue

            filtered_list.append(m)

        if not filtered_list:
            return Response({
                "next_musician": None,
                "has_more": False
            }, status=200)

        next_musician = filtered_list[0]
        serializer = MusicianSerializer(next_musician)
        
        return Response({
            "next_musician": serializer.data,
            "has_more": len(filtered_list) > 1
        }, status=200)


class ProfileReactionView(APIView):
    authentication_classes = []
    permission_classes = []
    parser_classes = [JSONParser]

    def post(self, request, pk):
        try:
            musician = Musician.objects.get(pk=pk)
        except Musician.DoesNotExist:
            return Response({"error": "Not found"}, status=404)

        action = request.data.get('action') # 'like' | 'skip'
        user_id_raw = request.data.get('user_id')
        
        user_id = user_id_raw
        if not user_id:
            user_id = uuid.UUID('00000000-0000-0000-0000-000000000001')
        else:
            try:
                user_id = uuid.UUID(str(user_id_raw))
            except (ValueError, TypeError):
                user_id = uuid.UUID('00000000-0000-0000-0000-000000000001')

        if action in ['like', 'skip']:
            Swipe.objects.update_or_create(
                target_musician=musician,
                user_id=user_id,
                defaults={'action': action}
            )

        if action == 'like' and musician.is_mutual_match:
            return Response({
                "match_status": "matched",
                "generated_task": {
                    "title": "Создайте совместный рифф на тему «Экспериментальный рок»",
                    "description": "Используйте демо-видео гитарного риффа и барабанную импровизацию для создания нового трека"
                }
            })

        return Response({
            "match_status": "not_matched"
        })


class FeedResetView(APIView):
    parser_classes = [JSONParser]

    def post(self, request):
        Swipe.objects.all().delete()
        return Response({"status": "reset"}, status=200)


class ResetSwipesView(APIView):
    authentication_classes = []
    permission_classes = []
    parser_classes = [JSONParser]

    def post(self, request):
        Swipe.objects.all().delete()
        return Response({'status': 'reset'}, status=200)