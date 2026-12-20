"""Account endpoints: register, logout, "me", and password change."""

from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.token_blacklist.models import (
    BlacklistedToken,
    OutstandingToken,
)
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    LogoutSerializer,
    PasswordChangeSerializer,
    RegisterSerializer,
    UserSerializer,
)


# ------ Tokens ------
# access & refresh tokens so the user stays logged in.
def tokens_for(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


# ------ Register ------
# POST /api/auth/register/ -> 201 with the new user and tokens
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    # A visitor has no account yet, so no login is required. (notes.md: Register view)
    permission_classes = [AllowAny]
    # Don't read a token here, so a bad Authorization header can't block signup
    authentication_classes = []
    # Rate limit from settings.py (20 per minute)
    throttle_scope = "auth"

    # Overridden so the response also contains tokens (the user is logged in at once)
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        # Invalid data stops here with an automatic 400 and field errors
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {"user": UserSerializer(user).data, **tokens_for(user)},
            status=status.HTTP_201_CREATED,
        )


# ------ Logout ------
# POST /api/auth/logout/ -> 204. Cancels the refresh token. (notes.md: Logout view)
class LogoutView(APIView):
    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            token = RefreshToken(serializer.validated_data["refresh"])
            # A user can only cancel their own token
            if str(token.get("user_id")) != str(request.user.pk):
                return Response(
                    {"detail": "Token does not belong to this user."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            token.blacklist()
        except TokenError:
            # Token is broken, expired or already cancelled
            return Response(
                {"detail": "Token is invalid or already logged out."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        # 204 means success with an empty body
        return Response(status=status.HTTP_204_NO_CONTENT)


# ------ Me ------
# GET / PATCH / PUT / DELETE /api/users/me/ for the signed-in account
class MeView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UserSerializer

    # No id in the URL: "me" is whoever the token says. (notes.md: Me view)
    def get_object(self):
        return self.request.user


# ------ Change password ------
# POST /api/users/me/password/ -> 204
class PasswordChangeView(APIView):
    def post(self, request):
        # context lets the serializer see who is asking
        serializer = PasswordChangeSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        # Only write the password column
        request.user.save(update_fields=["password"])
        # Sign out every session: old refresh tokens stop working
        for token in OutstandingToken.objects.filter(user=request.user):
            BlacklistedToken.objects.get_or_create(token=token)
        return Response(status=status.HTTP_204_NO_CONTENT)
