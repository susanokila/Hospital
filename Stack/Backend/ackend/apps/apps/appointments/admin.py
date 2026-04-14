from django.contrib import admin
from .models import Appointment

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ['patient', 'doctor', 'appointment_date', 'status', 'hospital']
    list_filter = ['status', 'appointment_type', 'hospital', 'appointment_date']
    search_fields = ['patient__first_name', 'patient__last_name']
    date_hierarchy = 'appointment_date'