from rest_framework import serializers
from .models import Patient

class PatientSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    hospital_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Patient
        fields = ['id', 'uuid', 'hospital', 'hospital_name', 'first_name', 'last_name',
                  'full_name', 'email', 'phone', 'date_of_birth', 'gender', 'address',
                  'emergency_contact', 'emergency_name', 'blood_type', 'allergies',
                  'medical_history', 'insurance_provider', 'insurance_number', 'photo',
                  'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'uuid', 'created_at', 'updated_at']
    
    def get_hospital_name(self, obj):
        return obj.hospital.name if obj.hospital else None