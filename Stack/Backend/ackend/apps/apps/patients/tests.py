from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from apps.patients.models import Patient
from apps.hospitals.models import Hospital
from apps.users.models import User

class PatientModelTest(TestCase):
    def setUp(self):
        self.hospital = Hospital.objects.create(
            name="Test Hospital",
            subdomain="test",
            phone="123456",
            address="Test Address"
        )
        
    def test_patient_creation(self):
        patient = Patient.objects.create(
            hospital=self.hospital,
            first_name="John",
            last_name="Doe",
            phone="254700000000",
            email="john@example.com",
            date_of_birth="1990-01-01",
            gender="MALE"
        )
        self.assertEqual(str(patient), "John Doe")
        self.assertEqual(patient.full_name, "John Doe")

class PatientAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.hospital = Hospital.objects.create(
            name="Test Hospital",
            subdomain="test",
            phone="123456",
            address="Test Address"
        )
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123',
            hospital=self.hospital
        )
        self.client.force_authenticate(user=self.user)
        
    def test_list_patients(self):
        Patient.objects.create(
            hospital=self.hospital,
            first_name="John",
            last_name="Doe",
            phone="254700000000",
            date_of_birth="1990-01-01"
        )
        response = self.client.get('/api/patients/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        
    def test_create_patient(self):
        data = {
            'first_name': 'Jane',
            'last_name': 'Doe',
            'phone': '254700000001',
            'date_of_birth': '1995-05-15',
            'gender': 'FEMALE'
        }
        response = self.client.post('/api/patients/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)