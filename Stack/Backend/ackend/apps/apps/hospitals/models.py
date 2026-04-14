import uuid
from django.db import models

class Hospital(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    name = models.CharField(max_length=255)
    subdomain = models.CharField(max_length=50, unique=True, help_text="e.g., myhospital")
    address = models.TextField()
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    logo = models.ImageField(upload_to='hospital_logos/', blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'hospitals_hospital'
        ordering = ['-created_at']

    def __str__(self):
        return self.name