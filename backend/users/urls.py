from django.urls import path
from . import views

urlpatterns = [
    path('users/<int:user_id>/preferred-words/', views.preferred_words, name='preferred_words'),
    path("profile/", views.profile),
    path('admins/', views.get_admins, name='get_admins'),
    path('children/', views.get_children, name='get_children'),
    path('unlock_admin/', views.unlock_admin, name='unlock_admin'),
    path('register/admin/', views.register_admin, name='register_admin'),
    path('register/child/', views.register_child, name='register_child'),
    path('login/admin/', views.login_admin, name='login_admin'),
    path('users/<int:user_id>/set_preferred_words/', views.set_preferred_words, name='set_preferred_words'),
    path("logs/", views.takingAlog, name="takingAlog")

]
