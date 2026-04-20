import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth.models import User

def reset_admin():
    try:
        user = User.objects.get(username='admin')
        user.set_password('admin123')
        user.save()
        print("Successfully reset password for 'admin' to 'admin123'")
    except User.DoesNotExist:
        print("User 'admin' does not exist")

if __name__ == "__main__":
    reset_admin()
