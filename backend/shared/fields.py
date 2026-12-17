"""A text field that's encrypted in the database."""

from cryptography.fernet import Fernet, MultiFernet
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.db import models

# For the private notes


def get_cipher():
    keys = settings.FIELD_ENCRYPTION_KEYS
    if not keys:
        raise ImproperlyConfigured("FIELD_ENCRYPTION_KEYS is not set.")
    # The first key encrypts. Older keys can still decrypt.
    return MultiFernet([Fernet(key) for key in keys])


class EncryptedTextField(models.TextField):
    # Run before saving: encrypt
    def get_prep_value(self, value):
        value = super().get_prep_value(value)
        if not value:
            return value
        return get_cipher().encrypt(value.encode()).decode()

    # Run after reading: decrypt
    def from_db_value(self, value, expression, connection):
        if not value:
            return value
        return get_cipher().decrypt(value.encode()).decode()
