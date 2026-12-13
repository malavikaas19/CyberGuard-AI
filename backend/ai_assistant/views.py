
import json
import requests

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny


class AIAssistantView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        question = request.data.get("question", "").strip()

        if not question:
            return Response(
                {"error": "Please enter a question."},
                status=400
            )

        prompt = f"""
You are a defensive cybersecurity awareness assistant.
Explain cybersecurity concepts in simple language.
Focus on synthetic security events, threat awareness,
safe prevention and defensive recommendations.
Never provide instructions for attacking real systems.

User question: {question}
"""

        try:
            response = requests.post(
                "http://localhost:11434/api/generate",
                json={
                    "model": "llama3.2:1b",
                    "prompt": prompt,
                    "stream": False
                },
                timeout=120
            )

            response.raise_for_status()
            result = response.json()

            return Response({
                "question": question,
                "answer": result.get("response", "")
            })

        except requests.exceptions.RequestException:
            return Response(
                {"error": "Unable to connect to Ollama. Check that Ollama is running."},
                status=503
            )
