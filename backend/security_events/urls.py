from django.urls import path
from django.urls import path, include
from .views import SecurityEventListCreateView

urlpatterns = [
    path('events/', SecurityEventListCreateView.as_view(), name='security-events'),
]