from io import BytesIO

import qrcode
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.conf import settings
from django.db import IntegrityError, transaction
from django.db.models import Max
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import Event, SongQueue, SongRequest, User
from .serializers import EventPublicSerializer


def is_dj_or_manager_for_event(user, event):
    if not user.is_authenticated or not hasattr(user, "role") or not user.role:
        return False
    if user.role == "MANAGER" and getattr(event, "created_by", None) == user:
        return True
    if user.role == "DJ" and getattr(event, "assigned_dj", None) == user:
        return True
    return False


def manager_owns_event(user, event):
    return (
        user.is_authenticated
        and getattr(user, "role", None) == "MANAGER"
        and event.created_by == user
    )


def build_guest_event_url(event_token):
    frontend = getattr(settings, "FRONTEND_BASE_URL", "http://localhost:5173").rstrip("/")
    return f"{frontend}/event/{event_token}"


def normalize_queue_positions(event):
    queue_items = list(
        SongQueue.objects.filter(event=event).select_related("song_request").order_by("position", "created_at")
    )
    for index, item in enumerate(queue_items, start=1):
        if item.position != index:
            item.position = index
    if queue_items:
        SongQueue.objects.bulk_update(queue_items, ["position", "updated_at"])


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(
        {
            "id": request.user.id,
            "username": request.user.username,
            "role": getattr(request.user, "role", None),
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_djs(request):
    if request.user.role != "MANAGER":
        return Response({"error": "Only managers can access DJs"}, status=403)

    djs = User.objects.filter(role="DJ").order_by("username")
    return Response(
        [
            {
                "id": dj.id,
                "username": dj.username,
                "active_events": Event.objects.filter(assigned_dj=dj, is_active=True).count(),
                "total_events": Event.objects.filter(assigned_dj=dj).count(),
            }
            for dj in djs
        ]
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_dj(request):
    if request.user.role != "MANAGER":
        return Response({"error": "Only managers can create DJs"}, status=403)

    username = (request.data.get("username") or "").strip()
    password = request.data.get("password") or ""
    event_token = (request.data.get("event_token") or "").strip()

    if not username or not password:
        return Response({"error": "Username and password are required"}, status=400)
    if len(password) < 6:
        return Response({"error": "Password must be at least 6 characters"}, status=400)
    if User.objects.filter(username=username).exists():
        return Response({"error": "Username already exists"}, status=400)

    selected_event = None
    if event_token:
        try:
            selected_event = Event.objects.get(event_token=event_token, created_by=request.user)
        except Event.DoesNotExist:
            return Response({"error": "Selected event not found"}, status=400)

        if selected_event.assigned_dj is not None:
            return Response({"error": "Selected event already has a DJ assigned"}, status=400)

    dj = User.objects.create_user(username=username, password=password, role="DJ")
    if selected_event:
        selected_event.assigned_dj = dj
        selected_event.save()

    return Response(
        {
            "id": dj.id,
            "username": dj.username,
            "assigned_event_token": selected_event.event_token if selected_event else None,
        },
        status=201,
    )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_dj(request, dj_id):
    if request.user.role != "MANAGER":
        return Response({"error": "Only managers can delete DJs"}, status=403)

    dj = get_object_or_404(User, id=dj_id, role="DJ")
    active_events = Event.objects.filter(assigned_dj=dj, is_active=True).count()
    if active_events:
        return Response(
            {"error": "Cannot delete this DJ while assigned to active events"},
            status=400,
        )

    dj.delete()
    return Response(status=204)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_event_by_token(request, event_token):
    try:
        event = Event.objects.get(event_token=event_token, is_active=True)
    except Event.DoesNotExist:
        return Response({"error": "Event not found or inactive"}, status=404)

    serializer = EventPublicSerializer(event)
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([AllowAny])
def submit_song_request(request):
    event_token = request.data.get("event_token")
    song_title = request.data.get("song_title")
    artist = request.data.get("artist")
    guest_name = request.data.get("guest_name", "")
    message = request.data.get("message", "")

    if not song_title or not artist:
        return Response({"error": "Song title and artist are required"}, status=400)

    try:
        event = Event.objects.get(event_token=event_token, is_active=True)
    except Event.DoesNotExist:
        return Response({"error": "Invalid event"}, status=400)

    duplicate = SongRequest.objects.filter(
        event=event,
        song_title__iexact=song_title,
        artist__iexact=artist,
        status__in=["PENDING", "IN_QUEUE", "NOW_PLAYING"],
    ).exists()

    if duplicate:
        return Response({"error": "This song is already requested"}, status=400)

    try:
        song = SongRequest.objects.create(
            event=event,
            guest_name=guest_name,
            song_title=song_title,
            artist=artist,
            message=message,
            status=SongRequest.Status.PENDING,
        )
    except IntegrityError:
        return Response({"error": "This song is already requested"}, status=400)

    try:
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f"event_{event_token}",
            {
                "type": "send_update",
                "data": {
                    "type": "NEW_REQUEST",
                    "song": {
                        "id": str(song.id),
                        "guest_name": song.guest_name,
                        "song_title": song.song_title,
                        "artist": song.artist,
                        "status": song.status,
                        "created_at": str(song.created_at),
                    },
                },
            },
        )
    except Exception:
        pass

    return Response({"message": "Song request submitted successfully"}, status=201)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_event(request):
    if request.user.role != "MANAGER":
        return Response({"error": "Only managers can create events"}, status=403)

    assigned_dj = request.data.get("assigned_dj")
    if assigned_dj:
        dj_exists = User.objects.filter(id=assigned_dj, role="DJ").exists()
        if not dj_exists:
            return Response({"error": "Assigned DJ is invalid"}, status=400)

    event = Event.objects.create(
        name=request.data.get("name"),
        event_type=request.data.get("event_type"),
        postal_code=request.data.get("postal_code"),
        event_date=request.data.get("event_date"),
        created_by=request.user,
        assigned_dj_id=assigned_dj,
    )

    return Response(
        {
            "id": str(event.id),
            "event_token": event.event_token,
            "event_url": build_guest_event_url(event.event_token),
            "qr_url": f"/api/events/{event.event_token}/qr/",
        },
        status=201,
    )


@api_view(["PATCH", "PUT"])
@permission_classes([IsAuthenticated])
def update_event(request, event_token):
    event = get_object_or_404(Event, event_token=event_token)
    if not manager_owns_event(request.user, event):
        return Response({"error": "Only the event owner can update this event"}, status=403)

    allowed_fields = ["name", "event_type", "postal_code", "event_date", "is_active", "assigned_dj"]
    for field in allowed_fields:
        if field not in request.data:
            continue

        if field == "assigned_dj":
            assigned_dj = request.data.get("assigned_dj")
            if assigned_dj in (None, ""):
                event.assigned_dj = None
            else:
                try:
                    event.assigned_dj = User.objects.get(id=assigned_dj, role="DJ")
                except User.DoesNotExist:
                    return Response({"error": "Assigned DJ is invalid"}, status=400)
        else:
            setattr(event, field, request.data.get(field))

    event.save()
    return Response(
        {
            "id": str(event.id),
            "name": event.name,
            "event_type": event.event_type,
            "postal_code": event.postal_code,
            "event_date": event.event_date,
            "event_token": event.event_token,
            "is_active": event.is_active,
            "assigned_dj": event.assigned_dj_id,
            "event_url": build_guest_event_url(event.event_token),
        }
    )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_event(request, event_token):
    event = get_object_or_404(Event, event_token=event_token)
    if not manager_owns_event(request.user, event):
        return Response({"error": "Only the event owner can delete this event"}, status=403)

    event.delete()
    return Response(status=204)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_events(request):
    if request.user.role == "MANAGER":
        events = Event.objects.filter(created_by=request.user).select_related("assigned_dj")
    elif request.user.role == "DJ":
        events = Event.objects.filter(assigned_dj=request.user).select_related("assigned_dj")
    else:
        return Response({"error": "Unauthorized role"}, status=403)

    data = [
        {
            "id": str(e.id),
            "name": e.name,
            "event_type": e.event_type,
            "postal_code": e.postal_code,
            "event_date": e.event_date,
            "event_token": e.event_token,
            "is_active": e.is_active,
            "event_url": build_guest_event_url(e.event_token),
            "assigned_dj": e.assigned_dj_id,
            "assigned_dj_username": e.assigned_dj.username if e.assigned_dj else None,
        }
        for e in events
    ]
    return Response(data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_event_for_dj(request, event_token):
    event = get_object_or_404(Event, event_token=event_token)
    if not is_dj_or_manager_for_event(request.user, event):
        return Response({"error": "You are not assigned to this event"}, status=403)

    pending = SongRequest.objects.filter(event=event, status="PENDING").order_by("created_at")
    queue_items = SongQueue.objects.filter(event=event).select_related("song_request").order_by("position")

    return Response(
        {
            "id": str(event.id),
            "name": event.name,
            "event_type": event.event_type,
            "event_date": event.event_date,
            "postal_code": event.postal_code,
            "is_active": event.is_active,
            "pending_requests": [
                {
                    "id": str(s.id),
                    "guest_name": s.guest_name,
                    "song_title": s.song_title,
                    "artist": s.artist,
                    "created_at": str(s.created_at),
                }
                for s in pending
            ],
            "queue": [
                {
                    "id": str(item.song_request.id),
                    "song_title": item.song_request.song_title,
                    "artist": item.song_request.artist,
                    "guest_name": item.song_request.guest_name,
                    "position": item.position,
                    "status": item.song_request.status,
                }
                for item in queue_items
            ],
        }
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def approve_song(request, song_id):
    song = get_object_or_404(SongRequest, id=song_id)
    if not is_dj_or_manager_for_event(request.user, song.event):
        return Response({"error": "Not authorized"}, status=403)

    song.status = SongRequest.Status.IN_QUEUE
    song.save()

    if not SongQueue.objects.filter(song_request=song).exists():
        last_position = SongQueue.objects.filter(event=song.event).aggregate(Max("position"))["position__max"] or 0
        SongQueue.objects.create(event=song.event, song_request=song, position=last_position + 1)

    try:
        channel_layer = get_channel_layer()
        queue = SongQueue.objects.filter(event=song.event).order_by("position")
        async_to_sync(channel_layer.group_send)(
            f"event_{song.event.event_token}",
            {
                "type": "send_update",
                "data": {
                    "type": "QUEUE_UPDATE",
                    "queue": [
                        {
                            "id": str(item.song_request.id),
                            "song_title": item.song_request.song_title,
                            "artist": item.song_request.artist,
                            "position": item.position,
                        }
                        for item in queue
                    ],
                },
            },
        )
    except Exception:
        pass

    return Response({"message": "Song approved and added to queue"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def reject_song(request, song_id):
    song = get_object_or_404(SongRequest, id=song_id)
    if not is_dj_or_manager_for_event(request.user, song.event):
        return Response({"error": "Not authorized"}, status=403)

    song.status = SongRequest.Status.REJECTED
    song.save()

    try:
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f"event_{song.event.event_token}",
            {"type": "send_update", "data": {"type": "REJECTED", "song_id": str(song.id)}},
        )
    except Exception:
        pass

    return Response({"message": "Song rejected"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def now_playing(request, song_id):
    song = get_object_or_404(SongRequest, id=song_id)
    if not is_dj_or_manager_for_event(request.user, song.event):
        return Response({"error": "Not authorized"}, status=403)

    SongRequest.objects.filter(event=song.event, status=SongRequest.Status.NOW_PLAYING).update(
        status=SongRequest.Status.PLAYED
    )
    SongQueue.objects.filter(song_request=song).delete()

    song.status = SongRequest.Status.NOW_PLAYING
    song.save()

    normalize_queue_positions(song.event)

    try:
        channel_layer = get_channel_layer()
        updated_queue = SongQueue.objects.filter(event=song.event).order_by("position")
        async_to_sync(channel_layer.group_send)(
            f"event_{song.event.event_token}",
            {
                "type": "send_update",
                "data": {
                    "type": "QUEUE_UPDATE",
                    "queue": [
                        {
                            "id": str(item.song_request.id),
                            "song_title": item.song_request.song_title,
                            "artist": item.song_request.artist,
                            "position": item.position,
                        }
                        for item in updated_queue
                    ],
                },
            },
        )
    except Exception:
        pass

    return Response({"message": "Now playing updated"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mark_as_played(request, song_id):
    song = get_object_or_404(SongRequest, id=song_id)
    if not is_dj_or_manager_for_event(request.user, song.event):
        return Response({"error": "Not authorized"}, status=403)

    SongQueue.objects.filter(song_request=song).delete()
    song.status = SongRequest.Status.PLAYED
    song.save()

    normalize_queue_positions(song.event)

    try:
        channel_layer = get_channel_layer()
        updated_queue = SongQueue.objects.filter(event=song.event).order_by("position")
        async_to_sync(channel_layer.group_send)(
            f"event_{song.event.event_token}",
            {
                "type": "send_update",
                "data": {
                    "type": "QUEUE_UPDATE",
                    "queue": [
                        {
                            "id": str(item.song_request.id),
                            "song_title": item.song_request.song_title,
                            "artist": item.song_request.artist,
                            "position": item.position,
                        }
                        for item in updated_queue
                    ],
                },
            },
        )
    except Exception:
        pass

    return Response({"message": "Song marked as played"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def reorder_queue(request, event_token):
    event = get_object_or_404(Event, event_token=event_token)
    if not is_dj_or_manager_for_event(request.user, event):
        return Response({"error": "Not authorized"}, status=403)

    song_ids = request.data.get("song_ids", [])
    queue_items = {
        str(item.song_request_id): item
        for item in SongQueue.objects.filter(event=event).order_by("position")
    }

    with transaction.atomic():
        items_to_shift = list(queue_items.values())
        for offset, item in enumerate(items_to_shift, start=1):
            item.position = 1000 + offset
        if items_to_shift:
            SongQueue.objects.bulk_update(items_to_shift, ["position", "updated_at"])

        ordered_items = []
        seen_song_ids = set()
        for song_id in song_ids:
            key = str(song_id)
            item = queue_items.get(key)
            if item and key not in seen_song_ids:
                ordered_items.append(item)
                seen_song_ids.add(key)

        for song_id, item in queue_items.items():
            if song_id not in seen_song_ids:
                ordered_items.append(item)

        for position, item in enumerate(ordered_items, start=1):
            item.position = position
        if ordered_items:
            SongQueue.objects.bulk_update(ordered_items, ["position", "updated_at"])

    try:
        channel_layer = get_channel_layer()
        updated_queue = SongQueue.objects.filter(event=event).order_by("position")
        async_to_sync(channel_layer.group_send)(
            f"event_{event_token}",
            {
                "type": "send_update",
                "data": {
                    "type": "QUEUE_UPDATE",
                    "queue": [
                        {
                            "id": str(item.song_request.id),
                            "song_title": item.song_request.song_title,
                            "artist": item.song_request.artist,
                            "position": item.position,
                        }
                        for item in updated_queue
                    ],
                },
            },
        )
    except Exception:
        pass

    return Response({"message": "Queue reordered successfully"})


@api_view(["GET"])
@permission_classes([AllowAny])
def get_qr_code(request, event_token):
    event = get_object_or_404(Event, event_token=event_token)
    if not event.is_active:
        return Response({"error": "Event is inactive"}, status=400)

    url = build_guest_event_url(event_token)
    qr = qrcode.make(url)
    buffer = BytesIO()
    qr.save(buffer, format="PNG")
    return HttpResponse(buffer.getvalue(), content_type="image/png")
