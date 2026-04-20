import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth.models import User
from users.models import UserProfile

def fix_profiles():
    for user in User.objects.all():
        UserProfile.objects.get_or_create(user=user)
        if user.is_superuser:
            user.profile.role = 'ADMIN'
            user.profile.can_manage_employees = True
            user.profile.can_manage_attendance = True
            user.profile.can_manage_payroll = True
            user.profile.can_manage_jobs = True
            user.profile.can_manage_candidates = True
            user.profile.can_schedule_interviews = True
            user.profile.save()
    print("Fixed user profiles.")

if __name__ == '__main__':
    fix_profiles()
