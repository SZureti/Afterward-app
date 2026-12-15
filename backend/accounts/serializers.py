"""Turn users into JSON and check incoming account data"""

from django.contrib.auth import get_user_model, password_validation
from rest_framework import serializers

User = get_user_model()


# ------ User Serializer ------
class UserSerializer(serializers.ModelSerializer):
    """The public shape of a user. The password is never included."""

    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "date_joined"]
        read_only_fields = ["id", "date_joined"]

    def validate_email(self, value):
        value = value.lower()
        others = User.objects.filter(email__iexact=value)
        if self.instance:
            others = others.exclude(pk=self.instance.pk)
        if others.exists():
            raise serializers.ValidationError(
                "An account already exists for that email."
            )
        return value


# ------- Register Serializer ------
class RegisterSerializer(UserSerializer):
    """Sign up: the same fields plus a password."""

    password = serializers.CharField(write_only=True)

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + ["password"]

    def validate(self, attrs):
        candidate = User(
            email=attrs.get("email"), first_name=attrs.get("first_name", "")
        )
        password_validation.validate_password(attrs["password"], candidate)
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)  # hashes the password


# ------ Password Change ------
class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)

    def validate_current_password(self, value):
        if not self.context["request"].user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate_new_password(self, value):
        password_validation.validate_password(value, self.context["request"].user)
        return value


# ------ Logout ------
class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()
