
from django.urls import path
from .views import MLPredictionView

urlpatterns = [
    path(
        'predict/',
        MLPredictionView.as_view(),
        name='ml-predict'
    ),
]
