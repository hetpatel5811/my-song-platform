from rest_framework import serializers
from .models import Event, SongRequest


class SongRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = SongRequest
        fields = [
            "id",
            "guest_name",
            "song_title",
            "artist",
            "status",
            "created_at"
        ]


class EventCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ['name', 'event_type', 'postal_code', 'event_date', 'assigned_dj']


class EventPublicSerializer(serializers.ModelSerializer):
    """Used by guests when they open the event page via QR / token"""
    queue = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "name",
            "event_type",
            "event_date",
            "is_active",
            "queue"
        ]

    def get_queue(self, obj):
        # Show "Now Playing" first, then the rest of the queue in correct order
        now_playing = SongRequest.objects.filter(
            event=obj,
            status="NOW_PLAYING"
        ).first()

        in_queue = SongRequest.objects.filter(
            event=obj,
            status="IN_QUEUE"
        ).select_related('songqueue').order_by('songqueue__position')

        queue_list = []

        # Add Now Playing at the top
        if now_playing:
            queue_list.append({
                "id": str(now_playing.id),
                "guest_name": now_playing.guest_name,
                "song_title": now_playing.song_title,
                "artist": now_playing.artist,
                "status": "NOW_PLAYING",
                "position": 0
            })

        # Add queued songs
        queue_list.extend(SongRequestSerializer(in_queue, many=True).data)

        return queue_list


class FullEventSerializer(serializers.ModelSerializer):
    """Used internally for DJ/Manager dashboard (pending + live queue)"""
    pending_requests = serializers.SerializerMethodField()
    queue = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id', 
            'name', 
            'event_type', 
            'event_date', 
            'postal_code', 
            'is_active', 
            'assigned_dj', 
            'pending_requests', 
            'queue'
        ]

    def get_pending_requests(self, obj):
        pending = SongRequest.objects.filter(
            event=obj, 
            status='PENDING'
        ).order_by('created_at')
        return SongRequestSerializer(pending, many=True).data

    def get_queue(self, obj):
        # For DJ view: show Now Playing + ordered queue
        now_playing = SongRequest.objects.filter(
            event=obj, status="NOW_PLAYING"
        ).first()

        in_queue = SongRequest.objects.filter(
            event=obj, 
            status="IN_QUEUE"
        ).select_related('songqueue').order_by('songqueue__position')

        queue_data = []

        if now_playing:
            queue_data.append({
                "id": str(now_playing.id),
                "guest_name": now_playing.guest_name,
                "song_title": now_playing.song_title,
                "artist": now_playing.artist,
                "status": "NOW_PLAYING",
                "position": 0
            })

        queue_data.extend(SongRequestSerializer(in_queue, many=True).data)
        return queue_data
    
# from rest_framework import serializers
# from .models import Event, SongRequest

# class SongRequestSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = SongRequest
#         fields = [
#             "id",
#             "guest_name",
#             "song_title",
#             "artist",
#             "status",
#             "created_at"
#         ]


# class EventPublicSerializer(serializers.ModelSerializer):
#     queue = serializers.SerializerMethodField()

#     class Meta:
#         model = Event
#         fields = [
#             "name",
#             "event_type",
#             "event_date",
#             "is_active",
#             "queue"
#         ]

#     def get_queue(self, obj):
#         approved_songs = SongRequest.objects.filter(
#             event=obj,
#             status__in=["APPROVED", "IN_QUEUE", "NOW_PLAYING"]
#         ).order_by("created_at")

#         return SongRequestSerializer(approved_songs, many=True).data
    
# class EventCreateSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Event
#         fields = ['name', 'event_type', 'postal_code', 'event_date', 'assigned_dj']

# class FullEventSerializer(serializers.ModelSerializer):
#     pending_requests = serializers.SerializerMethodField()
#     queue = serializers.SerializerMethodField()

#     class Meta:
#         model = Event
#         fields = ['id', 'name', 'event_type', 'event_date', 'postal_code', 
#                   'is_active', 'assigned_dj', 'pending_requests', 'queue']

#     def get_pending_requests(self, obj):
#         pending = SongRequest.objects.filter(event=obj, status='PENDING')
#         return SongRequestSerializer(pending, many=True).data

#     def get_queue(self, obj):
#         queued = SongRequest.objects.filter(
#             event=obj, status__in=['IN_QUEUE', 'NOW_PLAYING']
#         ).order_by('songqueue__position')  # join queue position
#         return SongRequestSerializer(queued, many=True).data