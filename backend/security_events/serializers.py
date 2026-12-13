from rest_framework import serializers
from .models import SecurityEvent


class SecurityEventSerializer(serializers.ModelSerializer):

    class Meta:
        model = SecurityEvent
        fields = [
            'id',
            'event_name',
            'event_type',
            'description',
            'risk_level',
            'status',
            'confidence',
            'is_synthetic',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'risk_level',
            'status',
            'confidence',
            'is_synthetic',
            'created_at',
        ]