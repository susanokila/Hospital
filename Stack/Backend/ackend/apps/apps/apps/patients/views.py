from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Patient
from .serializers import PatientSerializer

class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return Patient.objects.all()
        if user.hospital:
            return Patient.objects.filter(hospital=user.hospital)
        return Patient.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(hospital=self.request.user.hospital)
    
    @action(detail=True, methods=['get'])
    def medical_record(self, request, pk=None):
        patient = self.get_object()
        return Response({
            'patient': PatientSerializer(patient).data,
            'medical_history': patient.medical_history,
            'allergies': patient.allergies,
            'blood_type': patient.blood_type,
        })
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        query = request.query_params.get('q', '')
        patients = self.get_queryset().filter(
            Q(first_name__icontains=query) | 
            Q(last_name__icontains=query) |
            Q(phone__icontains=query) |
            Q(email__icontains=query) |
            Q(insurance_number__icontains=query)
        )[:20]
        serializer = self.get_serializer(patients, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        queryset = self.get_queryset()
        return Response({
            'total': queryset.count(),
            'male': queryset.filter(gender='MALE').count(),
            'female': queryset.filter(gender='FEMALE').count(),
        })