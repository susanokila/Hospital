from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.DashboardStats.as_view(), name='dashboard-stats'),
    path('revenue/', views.RevenueReport.as_view(), name='revenue-report'),
    path('patients/', views.PatientStatistics.as_view(), name='patient-statistics'),
]