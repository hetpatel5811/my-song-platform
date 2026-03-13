# from django.urls import path
# from .views import get_event_by_token, submit_song_request, approve_song, reject_song, now_playing

# urlpatterns = [
#     path("events/<str:event_token>/", get_event_by_token),
#     path("song-request/", submit_song_request, name="submit_song_request"),
#     path("song/<uuid:song_id>/approve/", approve_song),
#     path("song/<uuid:song_id>/now-playing/", now_playing),
#     path("song/<uuid:song_id>/reject/", reject_song),
# ]

# core/urls.py
from django.urls import path
from .views import (
    me,
    list_djs,
    create_dj,
    delete_dj,
    get_event_by_token,
    submit_song_request,
    create_event,
    update_event,
    delete_event,
    my_events,
    get_event_for_dj,
    approve_song,
    reject_song,
    now_playing,
    mark_as_played,
    reorder_queue,
    get_qr_code,
)

urlpatterns = [
    path("me/", me, name="me"),
    path("djs/", list_djs, name="list_djs"),
    path("djs/create/", create_dj, name="create_dj"),
    path("djs/<int:dj_id>/delete/", delete_dj, name="delete_dj"),

    # PROTECTED - DJ / Manager side
    path("events/create/", create_event, name="create_event"),
    path("events/<str:event_token>/update/", update_event, name="update_event"),
    path("events/<str:event_token>/delete/", delete_event, name="delete_event"),
    path("events/<str:event_token>/qr/", get_qr_code, name="get_qr_code"),
    path("my-events/", my_events, name="my_events"),
    path("events/<str:event_token>/dj/", get_event_for_dj, name="get_event_for_dj"),

    # PUBLIC - Guest side
    path("events/<str:event_token>/", get_event_by_token, name="get_event"),
    path("song-request/", submit_song_request, name="submit_song_request"),

    # Song actions
    path("song/<uuid:song_id>/approve/", approve_song, name="approve_song"),
    path("song/<uuid:song_id>/reject/", reject_song, name="reject_song"),
    path("song/<uuid:song_id>/now-playing/", now_playing, name="now_playing"),
    path("song/<uuid:song_id>/played/", mark_as_played, name="mark_as_played"),
    path("events/<str:event_token>/queue/reorder/", reorder_queue, name="reorder_queue"),
]
