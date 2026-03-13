import secrets
import uuid

from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q
from django.utils import timezone


# Previous models kept here for rollback/reference.
# from django.contrib.auth.models import AbstractUser
# from django.db import models
# import uuid
# import secrets
# from django.db.models import Max
# class User(AbstractUser):
#     ROLE_CHOICES = (
#         ('DJ', 'DJ'),
#         ('MANAGER', 'Manager'),
#     )
#     role = models.CharField(max_length=20, choices=ROLE_CHOICES)
#
# class Event(models.Model):
#     id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
#     name = models.CharField(max_length=255)
#     event_type = models.CharField(max_length=50)
#     postal_code = models.CharField(max_length=20)
#     event_date = models.DateTimeField()
#     event_token = models.CharField(max_length=100, unique=True, blank=True)
#     is_active = models.BooleanField(default=True)
#     created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_events')
#     assigned_dj = models.ForeignKey(User, on_delete=models.SET_NULL, null=True,
#                                     limit_choices_to={'role': 'DJ'}, related_name='dj_events')
#     def save(self, *args, **kwargs):
#         if not self.event_token:
#             self.event_token = secrets.token_urlsafe(16)
#         super().save(*args, **kwargs)
#
# class SongRequest(models.Model):
#     STATUS_CHOICES = (
#         ('PENDING', 'Pending'),
#         ('APPROVED', 'Approved'),
#         ('REJECTED', 'Rejected'),
#         ('IN_QUEUE', 'In Queue'),
#         ('NOW_PLAYING', 'Now Playing'),
#         ('PLAYED', 'Played'),
#     )
#
#     id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
#     event = models.ForeignKey(Event, on_delete=models.CASCADE)
#     guest_name = models.CharField(max_length=100, blank=True)
#     song_title = models.CharField(max_length=255)
#     message = models.TextField(blank=True)
#     artist = models.CharField(max_length=255)
#     status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
#     created_at = models.DateTimeField(auto_now_add=True)
#
# class SongQueue(models.Model):
#     event = models.ForeignKey(Event, on_delete=models.CASCADE)
#     song_request = models.OneToOneField(SongRequest, on_delete=models.CASCADE)
#     position = models.IntegerField()
#
#     pass


class User(AbstractUser):
    class Role(models.TextChoices):
        DJ = "DJ", "DJ"
        MANAGER = "MANAGER", "Manager"

    role = models.CharField(max_length=20, choices=Role.choices)

    def __str__(self):
        return f"{self.username} ({self.role})"


class Event(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    event_type = models.CharField(max_length=50, db_index=True)
    postal_code = models.CharField(max_length=20)
    event_date = models.DateTimeField(db_index=True)
    event_token = models.CharField(max_length=100, unique=True, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_events",
    )
    assigned_dj = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={"role": User.Role.DJ},
        related_name="dj_events",
    )
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-event_date", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.event_token:
            self.event_token = secrets.token_urlsafe(16)
        super().save(*args, **kwargs)

    def clean(self):
        super().clean()
        if self.assigned_dj and self.assigned_dj.role != User.Role.DJ:
            raise ValidationError({"assigned_dj": "Assigned user must have DJ role."})

    def __str__(self):
        return f"{self.name} ({self.event_token})"


class SongRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        REJECTED = "REJECTED", "Rejected"
        IN_QUEUE = "IN_QUEUE", "In Queue"
        NOW_PLAYING = "NOW_PLAYING", "Now Playing"
        PLAYED = "PLAYED", "Played"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="song_requests")
    guest_name = models.CharField(max_length=100, blank=True)
    song_title = models.CharField(max_length=255)
    message = models.TextField(blank=True)
    artist = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            models.Index(fields=["event", "status", "created_at"]),
            models.Index(fields=["event", "song_title", "artist"]),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["event", "song_title", "artist"],
                condition=Q(status__in=["PENDING", "IN_QUEUE", "NOW_PLAYING"]),
                name="uniq_active_song_per_event",
            ),
        ]

    def __str__(self):
        return f"{self.song_title} - {self.artist}"


class SongQueue(models.Model):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="queue_items")
    song_request = models.OneToOneField(
        SongRequest,
        on_delete=models.CASCADE,
        related_name="songqueue",
    )
    position = models.PositiveIntegerField()
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["position", "created_at"]
        constraints = [
            models.UniqueConstraint(fields=["event", "position"], name="uniq_queue_position_per_event"),
        ]

    def clean(self):
        super().clean()
        if self.song_request_id and self.event_id and self.song_request.event_id != self.event_id:
            raise ValidationError({"song_request": "Song request must belong to the same event."})

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.event_id} #{self.position}"
