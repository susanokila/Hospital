from django.contrib import admin
from .models import Patient

@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'phone', 'email', 'date_of_birth', 'hospital', 'created_at']
    list_filter = ['hospital', 'gender', 'blood_type', 'created_at']
    search_fields = ['first_name', 'last_name', 'phone', 'email']
    date_hierarchy = 'created_at'