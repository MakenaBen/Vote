from django.db import models
from django.contrib.auth.models import AbstractUser, Permission, Group

# Create your models here.
class User(AbstractUser):
    wallet_address = models.CharField(max_length=42, null=True, unique=True)

    #is user an admin
    is_election_admin = models.BooleanField(default=False)
    is_candidate = models.BooleanField(default=False)

    groups = models.ManyToManyField(
        Group,
        related_name='User',  # Change this to a unique name
        blank=True,
        help_text='The groups this user belongs to. A user will get all permissions granted to each of their groups.',
        verbose_name='groups'
    )
    
    user_permissions = models.ManyToManyField(
        Permission,
        related_name='permissions',  # Change this to a unique name
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions'
    )

    #how to display on admin dash
    def __str__(self) -> str:
        return self.username

