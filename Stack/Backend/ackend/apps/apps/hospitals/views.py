from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Hospital
from .serializers import HospitalSerializer

class HospitalViewSet(viewsets.ModelViewSet):
    queryset = Hospital.objects.all()
    serializer_class = HospitalSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return Hospital.objects.all()
        if user.hospital:
            return Hospital.objects.filter(id=user.hospital.id)
        return Hospital.objects.none()
    
    @action(detail=False, methods=['get'])
    def current(self, request):
        """Get current user's hospital"""
        if not request.user.hospital:
            return Response({'detail': 'No hospital assigned'}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(request.user.hospital)
        return Response(serializer.data)