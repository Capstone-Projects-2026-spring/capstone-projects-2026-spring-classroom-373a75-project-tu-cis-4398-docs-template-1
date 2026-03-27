import uuid
from datetime import datetime, timezone

from django.conf import settings
from django.http import JsonResponse
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .auth import get_user_from_token
from .models import User
from .serializers import AdminRegisterSerializer, ChildRegisterSerializer

APP_ACTIVITY_LOG_PATH = settings.BASE_DIR / "logs" / "app_activity.log"


def build_log_timestamp():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")


def normalize_log_value(value):
    if value is None:
        return ""

    normalized_value = " ".join(str(value).strip().split())
    return normalized_value.replace("|", "/")


def get_client_ip(request):
    forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")

    if forwarded_for:
        return normalize_log_value(forwarded_for.split(",")[0])

    return normalize_log_value(request.META.get("REMOTE_ADDR", ""))


def build_app_event_log_line(event_label, event_type, actor_type, guest_id="", user=None, ip_address=""):
    parts = [
        f"[{build_log_timestamp()}]",
        normalize_log_value(actor_type) or "guest",
        normalize_log_value(event_type) or "unknown",
        normalize_log_value(event_label) or "unspecified_event",
    ]

    if actor_type == "user" and user is not None:
        parts.append(f"user={normalize_log_value(f'{user.username}#{user.id}')}")
    elif guest_id:
        parts.append(f"guest={normalize_log_value(guest_id)}")

    if ip_address:
        parts.append(f"ip={normalize_log_value(ip_address)}")

    return " | ".join(parts)


def append_app_event_log(log_line):
    APP_ACTIVITY_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)

    with APP_ACTIVITY_LOG_PATH.open("a", encoding="utf-8") as log_file:
        log_file.write(f"{log_line}\n")

# Create your views here.
@api_view(['POST', 'GET'])
def preferred_words(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'User not found'}, status=404)
    if request.method == 'POST':
        preferred_words = request.data.get('preferredWords',[])
        interests = request.data.get('interests', [])
        user.preferred_words = preferred_words
        user.interests = interests
        user.save()
        return JsonResponse({'status': 'success', 'user_id': user_id, 'preferred_words': preferred_words, 'interests': interests})
    elif request.method == 'GET':
        return JsonResponse({
            'status': 'success',
            'user_id': user_id,
            'preferred_words': user.preferred_words,
            'interests': user.interests,
        })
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
def log_app_event(request):
    event_label = normalize_log_value(request.data.get("eventLabel"))
    event_type = normalize_log_value(request.data.get("eventType"))
    guest_id = normalize_log_value(request.data.get("guestId"))

    if not event_label or not event_type or not guest_id:
        return Response(
            {"error": "eventLabel, eventType, and guestId are required"},
            status=400,
        )

    user = get_user_from_token(request)
    actor_type = "user" if user else "guest"

    log_line = build_app_event_log_line(
        event_label=event_label,
        event_type=event_type,
        actor_type=actor_type,
        guest_id=guest_id,
        user=user,
        ip_address=get_client_ip(request),
    )
    append_app_event_log(log_line)

    return Response({"status": "logged", "actorType": actor_type}, status=201)
