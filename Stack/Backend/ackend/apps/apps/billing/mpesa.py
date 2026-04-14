import requests
import base64
import json
from datetime import datetime
from django.conf import settings

class MpesaIntegration:
    def __init__(self):
        self.consumer_key = settings.MPESA_CONSUMER_KEY
        self.consumer_secret = settings.MPESA_CONSUMER_SECRET
        self.shortcode = settings.MPESA_SHORTCODE
        self.passkey = settings.MPESA_PASSKEY
        self.sandbox = settings.MPESA_SANDBOX

    def get_access_token(self):
        url = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials" \
            if self.sandbox else \
            "https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials"
        
        response = requests.get(url, auth=(self.consumer_key, self.consumer_secret))
        data = response.json()
        return data.get('access_token')

    def generate_password(self):
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        password_str = f"{self.shortcode}{self.passkey}{timestamp}"
        return base64.b64encode(password_str.encode()).decode(), timestamp

    def stk_push(self, phone, amount, account_reference, transaction_desc="Payment"):
        access_token = self.get_access_token()
        password, timestamp = self.generate_password()
        
        url = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest" \
            if self.sandbox else \
            "https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest"
        
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "BusinessShortCode": self.shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": int(amount),
            "PartyA": phone,
            "PartyB": self.shortcode,
            "PhoneNumber": phone,
            "CallBackURL": settings.MPESA_CALLBACK_URL,
            "AccountReference": str(account_reference),
            "TransactionDesc": transaction_desc
        }
        
        try:
            response = requests.post(url, json=payload, headers=headers)
            return {"status": "success", "response_code": response.status_code, "data": response.json()}
        except Exception as e:
            return {"status": "error", "message": str(e)}