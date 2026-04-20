from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('USER', 'User'),
        ('TEAM_LEAD', 'Team Lead'),
        ('MANAGER', 'Manager'),
        ('ADMIN', 'Admin'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='USER')
    
    # Granular Feature Permissions (VelHR)
    can_view_employees = models.BooleanField(default=True)
    can_manage_employees = models.BooleanField(default=False)
    can_view_attendance = models.BooleanField(default=True)
    can_manage_attendance = models.BooleanField(default=False)
    can_view_leave = models.BooleanField(default=True)
    can_manage_leave = models.BooleanField(default=False)
    can_manage_payroll = models.BooleanField(default=False)
    can_view_helpdesk = models.BooleanField(default=True)
    can_view_expense = models.BooleanField(default=True)
    can_view_files = models.BooleanField(default=True)
    can_view_tasks = models.BooleanField(default=True)
    can_view_reports = models.BooleanField(default=True)
    can_edit_profile = models.BooleanField(default=True)
    
    # Granular Feature Permissions (VelRec)
    can_view_jobs = models.BooleanField(default=True)
    can_manage_jobs = models.BooleanField(default=False)
    can_view_candidates = models.BooleanField(default=False)
    can_manage_candidates = models.BooleanField(default=False)
    can_schedule_interviews = models.BooleanField(default=False)
    can_view_departments = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.username} - {self.role}"

@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)

@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    instance.profile.save()

class CompanySettings(models.Model):
    organization_name = models.CharField(max_length=100, default='Velocity Corp')
    system_language = models.CharField(max_length=50, default='English (United States)')
    timezone = models.CharField(max_length=50, default='UTC')
    
    def save(self, *args, **kwargs):
        self.pk = 1 # Force singleton
        super(CompanySettings, self).save(*args, **kwargs)
        
    @classmethod
    def load(cls):
        obj, created = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return f"Settings for {self.organization_name}"
