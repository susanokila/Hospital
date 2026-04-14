from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count, Sum, Q
from django.utils import timezone
from datetime import timedelta
from apps.patients.models import Patient
from apps.hospitals.models import Hospital
from apps.billing.models import Invoice, Payment
from apps.appointments.models import Appointment

class DashboardStats(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        hospital = request.user.hospital
        thirty_days_ago = timezone.now() - timedelta(days=30)
        
        patients = Patient.objects.filter(hospital=hospital)
        invoices = Invoice.objects.filter(patient__hospital=hospital)
        
        total_patients = patients.count()
        new_patients = patients.filter(created_at__gte=thirty_days_ago).count()
        
        total_revenue = invoices.filter(status='PAID').aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        pending_revenue = invoices.filter(status='PENDING').aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        monthly_revenue = invoices.filter(
            status='PAID',
            paid_at__gte=thirty_days_ago
        ).aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        
        pending_invoices = invoices.filter(status='PENDING').count()
        paid_invoices = invoices.filter(status='PAID').count()
        
        appointments_today = Appointment.objects.filter(
            hospital=hospital,
            appointment_date__date=timezone.now().date()
        ).count()
        
        return Response({
            'patients': {'total': total_patients, 'new_this_month': new_patients},
            'revenue': {
                'total': float(total_revenue),
                'pending': float(pending_revenue),
                'monthly': float(monthly_revenue)
            },
            'invoices': {'pending': pending_invoices, 'paid': paid_invoices, 'total': invoices.count()},
            'appointments_today': appointments_today
        })

class RevenueReport(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        hospital = request.user.hospital
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)
        
        daily_revenue = []
        for i in range(days):
            day = start_date + timedelta(days=i)
            day_start = day.replace(hour=0, minute=0, second=0)
            day_end = day.replace(hour=23, minute=59, second=59)
            
            revenue = Invoice.objects.filter(
                patient__hospital=hospital,
                status='PAID',
                paid_at__gte=day_start,
                paid_at__lte=day_end
            ).aggregate(Sum('total_amount'))['total_amount__sum'] or 0
            
            daily_revenue.append({
                'date': day.strftime('%Y-%m-%d'),
                'revenue': float(revenue)
            })
        
        return Response({'daily_revenue': daily_revenue})

class PatientStatistics(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        hospital = request.user.hospital
        patients = Patient.objects.filter(hospital=hospital)
        
        by_gender = patients.values('gender').annotate(count=Count('id'))
        by_blood_type = patients.values('blood_type').annotate(count=Count('id'))
        
        return Response({
            'by_gender': list(by_gender),
            'by_blood_type': list(by_blood_type),
            'total': patients.count()
        })