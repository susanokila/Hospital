from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Invoice, Payment
from .serializers import InvoiceSerializer, PaymentSerializer
from .mpesa import MpesaIntegration

class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return Invoice.objects.all()
        return Invoice.objects.filter(patient__hospital=user.hospital)
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'])
    def mark_paid(self, request, pk=None):
        invoice = self.get_object()
        invoice.status = 'PAID'
        invoice.paid_at = timezone.now()
        invoice.save()
        return Response(InvoiceSerializer(invoice).data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        invoice = self.get_object()
        invoice.status = 'CANCELLED'
        invoice.save()
        return Response(InvoiceSerializer(invoice).data)

class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return Payment.objects.all()
        return Payment.objects.filter(invoice__patient__hospital=user.hospital)
    
    @action(detail=False, methods=['post'])
    def stk_push(self, request):
        invoice_id = request.data.get('invoice_id')
        phone = request.data.get('phone')
        
        invoice = get_object_or_404(Invoice, pk=invoice_id)
        mpesa = MpesaIntegration()
        
        result = mpesa.stk_push(
            phone=phone,
            amount=float(invoice.total_amount),
            account_reference=invoice.invoice_number,
            transaction_desc=f"Payment for {invoice.invoice_number}"
        )
        
        if result.get('status') == 'success':
            checkout_id = result.get('data', {}).get('CheckoutRequestID')
            Payment.objects.create(
                invoice=invoice,
                amount=invoice.total_amount,
                transaction_type='MPESA',
                transaction_id=checkout_id,
                phone_number=phone,
                created_by=request.user
            )
        
        return Response(result)

class MpesaCallbackView(viewsets.ViewSet):
    permission_classes = [permissions.AllowAny]
    
    def create(self, request):
        callback_data = request.data
        stk_callback = callback_data.get('Body', {}).get('stkCallback', {})
        
        result_code = stk_callback.get('ResultCode')
        result_desc = stk_callback.get('ResultDesc')
        checkout_request_id = stk_callback.get('CheckoutRequestID')
        
        payment = Payment.objects.filter(transaction_id=checkout_request_id).first()
        
        if payment:
            payment.result_code = result_code
            payment.result_description = result_desc
            
            if result_code == 0:
                payment.status = 'COMPLETED'
                mpesa_receipt = stk_callback.get('CallbackMetadata', {}).get('Item', [{}])[0].get('Value')
                payment.mpesa_receipt = str(mpesa_receipt) if mpesa_receipt else None
                
                # Update invoice
                payment.invoice.status = 'PAID'
                payment.invoice.paid_at = timezone.now()
                payment.invoice.save()
            else:
                payment.status = 'FAILED'
            
            payment.save()
        
        return Response({'ResultCode': 0, 'ResultDesc': 'Callback received'})