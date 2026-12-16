"""Users sign in with their email address. There is no username."""

import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager


# ------ Account Manager: create users ------
class UserManager(BaseUserManager):
    """Create users with an email instead of a username."""

    # --- Migration files remember this manager despite later changes to the database ---
    use_in_migrations = True

    # --- Set User Account Values ---
    # Shared helper, the underscore means "internal use only", It hashes the password
    # **extra collects any extra keyword arguments into a dictionary.
    def _create_user(self, email, password, **extra):
        if not email:
            raise ValueError("An email address is required.")
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    # --- Set Default user account: no admin controls ---
    def create_user(self, email, password=None, **extra):
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra)

    # --- Set Admin User Account ---
    def create_superuser(self, email, password=None, **extra):
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        return self._create_user(email, password, **extra)

    # --- Email/username is not case sensitive ---
    def get_by_natural_key(self, username):
        """Used at login, so capital letters in the email don't matter."""
        return self.get(email__iexact=username)


# ------ The User ------
class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    username = None
    email = models.EmailField("email address", unique=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return self.email
