from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from apps.billing.models import Invoice, Payment
from apps.patients.models import Patient
from apps.hospitals.models import Hospital
from apps.users.models import User
from decimal import Decimal

class InvoiceModelTest(TestCase):
    def setUp(self):
        self.hospital = Hospital.objects.create(
            name="Test Hospital",
            subdomain="test",
            phone="123456"
        )
        self.patient = Patient.objects.create(
            hospital=self.hospital,
            first_name="John",
            last_name="Doe",
            phone="254700000000",
            date_of_birth="1990-01-01"
        )
        
    def test_invoice_creation(self):
        invoice = Invoice.objects.create(
            patient=self.patient,
            amount=Decimal("1000.00"),
            tax_amount=Decimal("100.00"),
            description="Test invoice"
        )
        self.assertEqual(invoice.total_amount, Decimal("1100.00"))
        self.assertEqual(invoice.status, 'PENDING')

class InvoiceAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.hospital = Hospital.objects.create(
            name="Test Hospital",
            subdomain="test",
            phone="123456"
        )
        self.patient = Patient.objects.create(
            hospital=self.hospital,
            first_name="John",
            last_name="Doe",
            phone="254700000000",
            date_of_birth="1990-01-01"
        )
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123',
            hospital=self.hospital
        )
        self.client.force_authenticate(user=self.user)
        
    def test_list_invoices(self):
        Invoice.objects.create(
            patient=self.patient,
            amount=Decimal("1000.00"),
            description="Test"
        )
        response = self.client.get('/api/billing/invoices/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
    def test_create_invoice(self):
        data = {
            'patient': self.patient.id,
            'amount': '500.00',
            'description': 'Medical services'
        }
        response = self.client.post('/api/billing/invoices/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

class PaymentAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.hospital = Hospital.objects.create(
            name="Test Hospital",
            subdomain="test",
            phone="123456"
        )
        self.patient = Patient.objects.create(
            hospital=self.hospital,
            first_name="John",
            last_name="Doe",
            phone="254700000000",
            date_of_birth="1990-01-01"
        )
        self.invoice = Invoice.objects.create(
            patient=self.patient,
            amount=Decimal("1000.00"),
            description="Test"
        )
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123',
            hospital=self.hospital
        )
        self.client.force_authenticate(user=self.user)
        
    def test_list_payments(self):
        Payment.objects.create(
            invoice=self.invoice,
            amount=Decimal("1000.00"),
            transaction_type='CASH'
        )
        response = self.client.get('/api/billing/payments/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)