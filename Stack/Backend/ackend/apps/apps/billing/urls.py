from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('invoices', views.InvoiceViewSet)
router.register('payments', views.PaymentViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('stk-push/', views.PaymentViewSet.as_view({'post': 'stk_push'}), name='stk-push'),
    path('callback/', views.MpesaCallbackView.as_view({'post': 'create'}), name='mpesa-callback'),
]