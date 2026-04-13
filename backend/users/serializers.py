from rest_framework import serializers
from .models import User

class AdminRegisterSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'role']

    def create(self, validated_data):
        email = validated_data.get('email')
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("Email is already in use.")
        validated_data['role'] = 'admin'
        password = validated_data.pop('password', None)
        user = User(**validated_data)
        # Hashing the password here, using the set_password method of the User model
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save()
        return user
    
class ChildRegisterSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ['id', 'username', 'guardian', 'role']

    def create(self, validated_data):
        validated_data['role'] = 'child'
        return User.objects.create(**validated_data)