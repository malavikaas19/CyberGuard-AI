from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),

    # User Authentication
    path("api/accounts/", include("accounts.urls")),

    # Security Events
    path("api/", include("security_events.urls")),
]