import os
import django
from django.utils import timezone
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth.models import User
from employees.models import Employee, Department
from attendance.models import Attendance, LeaveRequest

def seed():
    # Create departments
    hr_dept, _ = Department.objects.get_or_create(name='HR', description='Human Resources')
    it_dept, _ = Department.objects.get_or_create(name='IT', description='Information Technology')
    sales_dept, _ = Department.objects.get_or_create(name='Sales', description='Sales and Marketing')

    # Create admin user
    if not User.objects.filter(username='admin').exists():
        admin_user = User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
        admin_user.first_name = 'System'
        admin_user.last_name = 'Administrator'
        admin_user.save()
        
        # Create employee profile for admin
        Employee.objects.create(
            user=admin_user,
            employee_id='EMP000',
            department=hr_dept,
            job_title='HR Manager',
            date_joined=date.today() - timedelta(days=365),
            phone_number='1234567890',
            address='123 Admin Lane',
            base_salary=75000.00
        )

    # Create regular employees
    employees_data = [
        ('john_doe', 'John', 'Doe', 'EMP001', it_dept, 'Senior Developer', 60000.00),
        ('jane_smith', 'Jane', 'Smith', 'EMP002', hr_dept, 'HR Specialist', 50000.00),
        ('mike_ross', 'Mike', 'Ross', 'EMP003', sales_dept, 'Sales Executive', 45000.00),
    ]

    for username, first, last, emp_id, dept, title, salary in employees_data:
        if not User.objects.filter(username=username).exists():
            user = User.objects.create_user(username, f"{username}@example.com", 'password123')
            user.first_name = first
            user.last_name = last
            user.save()

            emp = Employee.objects.create(
                user=user,
                employee_id=emp_id,
                department=dept,
                job_title=title,
                date_joined=date.today() - timedelta(days=100),
                phone_number='9876543210',
                address='456 Employee St',
                base_salary=salary
            )

            # Seed some attendance
            Attendance.objects.create(
                employee=emp,
                date=date.today(),
                clock_in=timezone.now().replace(hour=9, minute=0),
                status='PRESENT'
            )

    print("Successfully seeded data.")

if __name__ == '__main__':
    seed()
