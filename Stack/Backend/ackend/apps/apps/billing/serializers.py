from rest_framework import serializers
from .models import Invoice, InvoiceItem, Payment

class InvoiceItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = InvoiceItem
        fields = ['id', 'description', 'quantity', 'unit_price', 'total_price']
        read_only_fields = ['id', 'total_price']

class InvoiceSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()
    items = InvoiceItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = Invoice
        fields = ['id', 'uuid', 'patient', 'patient_name', 'invoice_number', 'amount',
                  'tax_amount', 'discount_amount', 'total_amount', 'description',
                  'status', 'due_date', 'paid_at', 'notes', 'items', 'created_at', 'updated_at']
        read_only_fields = ['id', 'uuid', 'invoice_number', 'created_at', 'updated_at']
    
    def get_patient_name(self, obj):
        return f"{obj.patient.first_name} {obj.patient.last_name}"

class PaymentSerializer(serializers.ModelSerializer):
    invoice_number = serializers.SerializerMethodField()
    
    class Meta:
        model = Payment
        fields = ['id', 'uuid', 'invoice', 'invoice_number', 'amount', 'transaction_type',
                  'transaction_id', 'mpesa_receipt', 'phone_number', 'status',
                  'result_code', 'result_description', 'created_at']
        read_only_fields = ['id', 'uuid', 'created_at']
    
    def get_invoice_number(self, obj):
        return obj.invoice.invoice_number