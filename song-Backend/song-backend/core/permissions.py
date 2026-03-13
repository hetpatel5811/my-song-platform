# core/permissions.py
from rest_framework.permissions import BasePermission

class IsEventOwnerOrAssignedDJ(BasePermission):
    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user.is_authenticated:
            return False
        if user.role == 'MANAGER' and obj.created_by == user:
            return True
        if user.role == 'DJ' and obj.assigned_dj == user:
            return True
        return False