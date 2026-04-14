from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from apps.users.models import User
from apps.hospitals.models import Hospital

class UserModelTest(TestCase):
    def setUp(self):
        self.hospital = Hospital.objects.create(
            name="Test Hospital",
            subdomain="test",
            phone="123456"
        )
        
    def test_user_creation(self):
        user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123',
            hospital=self.hospital,
            role='DOCTOR'
        )
        self.assertEqual(user.username, 'testuser')
        self.assertEqual(user.role, 'DOCTOR')
        self.assertTrue(user.check_password('testpass123'))

class AuthAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.hospital = Hospital.objects.create(
            name="Test Hospital",
            subdomain="test",
            phone="123456"
        )
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123',
            hospital=self.hospital
        )
        
    def test_login_success(self):
        data = {'username': 'testuser', 'password': 'testpass123'}
        response = self.client.post('/api/users/login/', data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        
    def test_login_failure(self):
        data = {'username': 'testuser', 'password': 'wrongpass'}
        response = self.client.post('/api/users/login/', data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        
    def test_register(self):
        data = {
            'username': 'newuser',
            'email': 'new@example.com',
            'password': 'newpass123',
            'password2': 'newpass123',
            'first_name': 'New',
            'last_name': 'User'
        }
        response = self.client.post('/api/users/register/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)