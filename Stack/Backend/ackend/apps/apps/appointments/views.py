from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from .models import Appointment
from .serializers import AppointmentSerializer

class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'appointment_date', 'doctor']
    search_fields = ['patient__first_name', 'patient__last_name', 'reason']
    ordering_fields = ['appointment_date', 'created_at']
    
    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return Appointment.objects.all()
        if user.hospital:
            return Appointment.objects.filter(hospital=user.hospital)
        return Appointment.objects.filter(doctor=user)
    
    def perform_create(self, serializer):
        serializer.save(
            hospital=self.request.user.hospital,
            created_by=self.request.user
        )
    
    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        appointment = self.get_object()
        appointment.status = 'CONFIRMED'
        appointment.save()
        return Response(AppointmentSerializer(appointment).data)
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        appointment = self.get_object()
        appointment.status = 'COMPLETED'
        appointment.notes = request.data.get('notes', '')
        appointment.save()
        return Response(AppointmentSerializer(appointment).data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        appointment = self.get_object()
        appointment.status = 'CANCELLED'
        appointment.save()
        return Response(AppointmentSerializer(appointment).data)
    
    @action(detail=False, methods=['get'])
    def today(self, request):
        from django.utils import timezone
        from datetime import timedelta
        today = timezone.now().date()
        tomorrow = today + timedelta(days=1)
        appointments = self.get_queryset().filter(
            appointment_date__date__gte=today,
            appointment_date__date__lt=tomorrow
        )
        serializer = self.get_serializer(appointments, many=True)
        return Response(serializer.data)