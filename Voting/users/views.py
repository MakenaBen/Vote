from django.shortcuts import render
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework.response import Response
from eth_account import Account
from eth_account.messages import encode_defunct #prepare msg for signing
import json

User = get_user_model

class LoginView(APIView):
    def post(self, request):
        wallet_address = request.data.get('address')
        signature = request.data.get('signature')#retrieve signature
        message = request.data.get('message')

        if not wallet_address or not signature or not message:
            return Response({'error': 'Missing fields'}, status=400)
        
        #verify signature
        try:
            message_encoded = encode_defunct(text=message)
            recovered = Account.recover_message(message_encoded, signature=signature)
        except Exception as e:
            return Response({'error': 'Invalid signature'}, status=400)
        
        
        if recovered.lower() != wallet_address.lower():
            return Response({'error': 'Signature mismatch'}, status=400)
        
        #get or create usr based on wallet address
        user, _ = User.objects.get_or_create(wallet_address=wallet_address, defaults={'username: wallet_address'})


        #log in using django session=based auth
        from django.contrib.auth import login
        login(request, user)

        #return a success response with the username of logged in user
        return Response({'message': 'Logged in', 'user': user.username})







