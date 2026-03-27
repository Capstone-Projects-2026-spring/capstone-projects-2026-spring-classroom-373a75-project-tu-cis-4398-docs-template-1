from django.urls import path
from . import views
from .views import register_admin, register_child, profile

urlpatterns = [
    path('register/admin/', register_admin, name='register_admin'),
    path('register/child/', register_child, name='register_child'),
    path('login/admin/', views.login_admin, name='login_admin'),
    path('logs/app-events/', views.log_app_event, name='log_app_event'),
    path('users/<int:user_id>/preferred-words/', views.preferred_words, name='preferred_words'),
    path("profile/", profile),
    path('admins/', views.get_admins, name='get_admins'),
    path('children/', views.get_children, name='get_children'),
    path('unlock_admin/', views.unlock_admin, name='unlock_admin'),
    path('users/<int:user_id>/set_preferred_words/', views.set_preferred_words, name='set_preferred_words'),
]
