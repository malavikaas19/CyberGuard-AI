
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import SecurityEvent
from .serializers import SecurityEventSerializer
from ml_engine.views import MLPredictionView
import joblib
from pathlib import Path


MODEL_PATH = (
    Path(__file__).resolve().parent.parent
    / "ml_engine"
    / "ml_models"
    / "security_model.joblib"
)


class SecurityEventListCreateView(generics.ListCreateAPIView):
    queryset = SecurityEvent.objects.all().order_by('-created_at')
    serializer_class = SecurityEventSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        description = serializer.validated_data["description"]

        model = joblib.load(MODEL_PATH)
        prediction = model.predict([description])[0]
        probabilities = model.predict_proba([description])[0]
        confidence = round(float(max(probabilities)) * 100, 2)

        if prediction == "SUSPICIOUS":
            risk_level = "MEDIUM"
            event_status = "SUSPICIOUS"
        else:
            risk_level = "LOW"
            event_status = "NORMAL"

        serializer.save(
            is_synthetic=True,
            risk_level=risk_level,
            status=event_status,
            confidence=confidence
        )
