from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


# ------ Add User to the Admin site ------
@admin.register(User)
class UserAdmin(BaseUserAdmin):
    # Admin expects a username, so swap in email
    ordering = ["email"]
    # Columns: list of users
    list_display = ["email", "first_name", "last_name", "is_staff", "date_joined"]
    # Fields for search box
    search_fields = ["email", "first_name", "last_name"]
    # Layout of the edit page
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name")}),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        ("Dates", {"fields": ("last_login", "date_joined")}),
    )
    # Layout of the "add user" page
    add_fieldsets = (
        (None, {"classes": ("wide",), "fields": ("email", "password1", "password2")}),
    )
