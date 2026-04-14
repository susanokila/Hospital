from django.contrib import admin
from .models import Invoice, Payment

@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ['invoice_number', 'patient', 'total_amount', 'status', 'created_at']
    list_filter = ['status', 'hospital']
    search_fields = ['invoice_number', 'patient__first_name', 'patient__last_name']

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['invoice', 'amount', 'transaction_type', 'status', 'created_at']
    list_filter = ['status', 'transaction_type']
    search_fields = ['transaction_id', 'invoice__invoice_number']