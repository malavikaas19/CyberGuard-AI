
from django.db import models


class SecurityEvent(models.Model):

    EVENT_TYPES = [
        ('NETWORK', 'Network'),
        ('LOGIN', 'Login'),
        ('SYSTEM', 'System'),
        ('APPLICATION', 'Application'),
        ('SYNTHETIC', 'Synthetic Attack'),
    ]

    RISK_LEVELS = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('CRITICAL', 'Critical'),
    ]

    STATUS_CHOICES = [
        ('NORMAL', 'Normal'),
        ('SUSPICIOUS', 'Suspicious'),
        ('UNDER_REVIEW', 'Under Review'),
    ]

    event_name = models.CharField(max_length=200)
    event_type = models.CharField(
        max_length=20,
        choices=EVENT_TYPES,
        default='SYNTHETIC'
    )
    description = models.TextField()
    risk_level = models.CharField(
        max_length=20,
        choices=RISK_LEVELS,
        default='LOW'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='NORMAL'
    )
    confidence = models.FloatField(default=0.0)
    is_synthetic = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.event_name
