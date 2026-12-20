from rest_framework import generics
from rest_framework.permissions import AllowAny
from .serializers import RegisterSerializer, ProfileSerializer
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
import secrets
from datetime import timedelta
from django.utils import timezone
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from .models import CustomUser, PasswordResetOTP
from django.contrib.auth.hashers import check_password

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]



class ProtectedProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self,request):
       serializer = ProfileSerializer(request.user)
       return Response(serializer.data)

    def put(self, request):
        serializer = ProfileSerializer(request.user, data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=400)    



class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        current_password = request.data.get('current_password')
        new_password = request.data.get('new_password')


        if not current_password:
            return Response(
                {'error' : 'Current password is required'}, status=400
            )

        if not user.check_password(current_password):
            return Response(
                {'error': 'Current password is incorrect'}, status=400
            )

        if not new_password:
            return Response(
                {'error': 'New password is required'}, status=400
            )

        if current_password == new_password:
            return Response(
                {'error': 'New password must be different from current password'}, status=400
            )

        try:
            validate_password(new_password, user)
        except ValidationError as error:
            return Response(
                {'error': error.messages}, status=400
            )

        
        user.set_password(new_password)
        user.save()
       

        return Response(
            {'message': 'Password changed successfully'}
        )



class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')

        if not email:
            return Response(
                {'error': 'Email is required'}, status=400
            )

        try:
            user = CustomUser.objects.get(email=email)
        except CustomUser.DoesNotExist:
            return Response(
                {'message': 'If an account exists, an OTP has been sent.'}
            )    

        PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)
        otp =str(secrets.randbelow(900000) + 100000)
        expires_at = timezone.now() + timedelta(minutes=5)

        PasswordResetOTP.objects.create(user=user, otp=make_password(otp), expires_at=expires_at)
        send_mail(
            'ExpenseFlow Password Reset OTP', 
            f'Your Password reset OTP is {otp}. It is valid for 5 minutes.',
            None,
            [user.email],
            fail_silently=False
        )

        return Response(
            {'message': 'If an account exists, an OTP has been sent.'}
        )



class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        otp = request.data.get('otp')

        if not email or not otp:
            return Response(
                {'error': 'Email and OTP are required'}, status=400
            )

        try:
            user = CustomUser.objects.get(email=email)
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'Invalid email or OTP'}, status=400
            )
        otp_record = PasswordResetOTP.objects.filter(user=user, is_used=False).order_by('-created_at').first()

        if not otp_record:
            return Response(
                {'error': 'Invalid or expired OTP'}, status=400
            )

        if timezone.now() > otp_record.expires_at:
            otp_record.is_used = True
            otp_record.save()

            return Response(
                {'error': 'OTP has expired'}, status=400
            )

        if otp_record.attempts >= 5:
            otp_record.is_used = True
            otp_record.save()

            return Response(
                {'error': 'Maximum OTP attempts exceeded'}, status=400
            )

        if not check_password(otp, otp_record.otp):
            otp_record.attempts += 1
            otp_record.save()

            return Response(
                {'error': 'Invalid OTP'}, status=400
            )

        reset_token = secrets.token_urlsafe(32)
        otp_record.reset_token = make_password(reset_token)
        otp_record.save()


        return Response({
            'message': 'OTP verified successfully',
            'reset_token': reset_token
            }
        )


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        reset_token = request.data.get('reset_token')
        new_password = request.data.get('new_password')

        if not email or not reset_token or not new_password:
            return Response(
                {'error': 'Email, reset token and new password are required'}, status=400
            )    

        try:
            user = CustomUser.objects.get(email=email)
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'Invalid reset request'}, status=400
            )

        otp_record = PasswordResetOTP.objects.filter(user=user, is_used=False).order_by('-created_at').first()

        if not otp_record or not otp_record.reset_token:
            return Response(
                {'error': 'Please verify your OTP first'}, status=400
            )

        if timezone.now() > otp_record.expires_at:
            otp_record.is_used = True
            otp_record.save()


            return Response(
                {'error': 'Reset request has expired. Please request a new OTP'}, status=400
            )

        if not check_password(reset_token, otp_record.reset_token):
            return Response(
                {'error': 'Invalid reset toke'}, status=400
            )

        try:
            validate_password(new_password, user)
        except ValidationError as error:
            return Response(
                {'error': 'error.messages'}, status=400
            )

        user.set_password(new_password)
        user.save()

        otp_record.is_used = True
        otp_record.reset_token = None
        otp_record.save()

        PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True, reset_token=None)

        return Response(
            {'message': 'Password reset successfully'}
        )