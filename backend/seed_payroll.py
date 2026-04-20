import os
import django
from datetime import date

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from employees.models import Employee
from payroll.models import PayrollRecord

def seed_payroll():
    employees = Employee.objects.all()
    today = date.today()
    month = today.month
    year = today.year

    for emp in employees:
        # Last month
        last_month = month - 1 if month > 1 else 12
        last_year = year if month > 1 else year - 1
        
        if not PayrollRecord.objects.filter(employee=emp, month=last_month, year=last_year).exists():
            PayrollRecord.objects.create(
                employee=emp,
                month=last_month,
                year=last_year,
                base_salary=emp.base_salary,
                net_salary=emp.base_salary,
                status='PAID',
                payment_date=date(last_year, last_month, 28)
            )

    print("Successfully seeded payroll data.")

if __name__ == '__main__':
    seed_payroll()
