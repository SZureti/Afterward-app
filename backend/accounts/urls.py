from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import LogoutView, MeView, PasswordChangeView, RegisterView


# ------ Login and refresh ------
# Ready-made views from simplejwt. Subclass them to add the rate limit.
class LoginView(TokenObtainPairView):
    """POST email + password -> access and refresh tokens."""

    throttle_scope = "auth"


class RefreshView(TokenRefreshView):
    """POST a refresh token -> a new access token (and a new refresh token)."""

    throttle_scope = "auth"


urlpatterns = [
    # ------ Auth: /api/auth/... ------
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/login/", LoginView.as_view(), name="login"),
    path("auth/refresh/", RefreshView.as_view(), name="token-refresh"),
    path("auth/logout/", LogoutView.as_view(), name="logout"),
    # ------ Me: /api/users/me/... ------
    path("users/me/", MeView.as_view(), name="me"),
    path("users/me/password/", PasswordChangeView.as_view(), name="me-password"),
]
