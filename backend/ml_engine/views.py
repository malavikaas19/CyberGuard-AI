from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
import joblib
from pathlib import Path


MODEL_PATH = Path(__file__).resolve().parent / "ml_models" / "security_model.joblib"


class MLPredictionView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        description = request.data.get("description", "").strip()

        if not description:
            return Response(
                {"error": "Please provide an event description."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            model = joblib.load(MODEL_PATH)
            prediction = model.predict([description])[0]

            probabilities = model.predict_proba([description])[0]
            confidence = round(float(max(probabilities)) * 100, 2)

            return Response({
                "prediction": prediction,
                "confidence": confidence,
                "description": description
            })

        except Exception as error:
            return Response(
                {"error": str(error)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )