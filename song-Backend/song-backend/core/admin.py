from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Event, SongRequest, SongQueue


# Custom User Admin
@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Role Information", {"fields": ("role",)}),
    )


# Event Admin
@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("name", "event_type", "postal_code", "event_date", "is_active")
    search_fields = ("name", "postal_code")
    list_filter = ("event_type", "is_active")


# Song Request Admin
@admin.register(SongRequest)
class SongRequestAdmin(admin.ModelAdmin):
    list_display = ("song_title", "artist", "event", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("song_title", "artist", "guest_name")


# Song Queue Admin
@admin.register(SongQueue)
class SongQueueAdmin(admin.ModelAdmin):
    list_display = ("event", "song_request", "position")