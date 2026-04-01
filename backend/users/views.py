#from django.shortcuts import render
import os
import token
import uuid
from django.http import JsonResponse
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.response import Response

from django.conf import settings
from .models import User
from .serializers import AdminRegisterSerializer, ChildRegisterSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated

# Create your views here.
@api_view(['POST', 'GET'])
def preferred_words(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'User not found'}, status=404)
    if request.method == 'POST':
        preferred_words = request.data.get('preferredWords',[])
        print(f"Returning preferred words for user {user_id}: {preferred_words}")
        interests = request.data.get('interests', [])
        user.preferred_words = preferred_words
        user.interests = interests
        user.save()
        return JsonResponse({'status': 'success', 'user_id': user_id, 'preferred_words': preferred_words, 'interests': interests})
    elif request.method == 'GET':
        print(f"Returning preferred words for user {user_id}: {preferred_words}")
        return JsonResponse({'status': 'success', 'user_id': user_id, 'preferred_words': preferred_words})
    else:
        return JsonResponse({'status': 'error', 'message': 'Invalid request method'}, status=400)
    
@api_view(['POST'])
def set_preferred_words(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'User not found'}, status=404)

    preferred_words = request.data.get('preferredWords', [])
    interests = request.data.get('interests', [])
    user.preferred_words = preferred_words
    user.interests = interests
    user.save()

    return JsonResponse({'status': 'success', 'user_id': user_id, 'preferred_words': preferred_words, 'interests': interests})

@api_view(['POST'])
def register_admin(request):

    serializer = AdminRegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()
    
        token = str(uuid.uuid4())
        user.token = token
        user.save()
        
        return Response({
            "user": serializer.data,
            "token": token
        })
    return Response(serializer.errors, status=400)

@api_view(['POST'])
def register_child(request):

    serializer = ChildRegisterSerializer(data=request.data)

    if serializer.is_valid():
        guardian_id = request.data.get("guardian_id")
        guardian = User.objects.get(id=guardian_id)
        user = serializer.save(guardian=guardian)

        token = str(uuid.uuid4())
        user.token = token
        user.save()

        return Response({
            "user": serializer.data,
            "token": token
        })
    return Response(serializer.errors, status=400)

@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def profile(request):

    auth_header = request.headers.get("Authorization")

    if not auth_header:
        return Response({"error": "No token provided"}, status=401)

    try:
        token = auth_header.split(" ")[1]  # "Token abc123"
        user = User.objects.get(token=token)

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
        })

    except Exception as e:
        return Response({"error": "Invalid token"}, status=401)

@api_view(['POST']) #look into hashing passwords and authentication tokens for security in the future
def login_admin(request):

    email = request.data.get("email")
    password = request.data.get("password")

    try:
        user = User.objects.get(email=email, role='admin')
        if user.password == password:
            return Response({
            "message": "Login successful",
            "user_id": user.id,
            "role": user.role,
            "token": user.token
        })
        else:
            return Response({"error": "Invalid credentials"}, status=400)
    except User.DoesNotExist:
        return Response({"error": "Invalid credentials"}, status=400)

@api_view(['GET'])
def get_admins(request):
    admins = User.objects.filter(role='admin')
    admin_data = [{"id": admin.id, "username": admin.username, "email": admin.email} for admin in admins]
    return Response(admin_data)

@api_view(['GET'])
def get_children(request):
    admin_id = request.GET.get("admin_id")

    if not admin_id:
        return Response({"error": "admin_id required"}, status=400)

    children = User.objects.filter(guardian_id=admin_id, role='child')

    data = [{"id": c.id, "username": c.username} for c in children]

    return Response(data)

@api_view(['POST'])
def unlock_admin(request):
    password = request.data.get("password")
    user = request.user
    if user.check_password(password):
        return Response({"success": True})
    return Response({"success": False})



@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def takingAlog(request):
    log_message = request.body.decode("utf-8", errors="replace")
    print(f"Received log: {log_message}")
    base_dir = settings.BASE_DIR
    log_file_path = os.path.join(base_dir, '..', 'claac', 'logs', 'log.txt')
    with open(log_file_path, "a") as f:
        f.write(f"{log_message}\n")
    return Response({"ok": True}, status=200)

