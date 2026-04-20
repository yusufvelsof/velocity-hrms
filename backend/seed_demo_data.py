import os
import django
import random
from django.utils import timezone
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth.models import User
from employees.models import Employee, Department
from attendance.models import Attendance, LeaveRequest
from recruitment.models import JobOpening, Candidate, Application, Interview
from users.models import UserProfile, CompanySettings

def seed():
    print("Starting fresh demo data seeding...")

    # 0. Clear existing data (except admin user)
    # Be careful not to delete the admin user we are logged in as
    Attendance.objects.all().delete()
    LeaveRequest.objects.all().delete()
    Interview.objects.all().delete()
    Application.objects.all().delete()
    JobOpening.objects.all().delete()
    Candidate.objects.all().delete()
    # Delete employees except EMP000 (admin)
    Employee.objects.exclude(employee_id='EMP000').delete()
    # Delete users except admin
    User.objects.exclude(username='admin').delete()
    
    print("Cleared existing non-admin data.")

    # 1. Company Settings
    settings = CompanySettings.load()
    settings.organization_name = "Velocity Corp"
    settings.save()

    # 2. Departments
    departments = [
        ('Engineering', 'Software development and infrastructure'),
        ('Design', 'UI/UX and Product Design'),
        ('HR', 'Human Resources and Culture'),
        ('Sales', 'Sales and Business Development'),
        ('Marketing', 'Brand and Growth Marketing'),
        ('Finance', 'Financial planning and accounting'),
    ]
    dept_objs = {}
    for name, desc in departments:
        dept, _ = Department.objects.get_or_create(name=name, defaults={'description': desc})
        dept_objs[name] = dept

    # 3. Create/Update Admin
    admin_user, _ = User.objects.get_or_create(username='admin', defaults={
        'is_superuser': True, 
        'is_staff': True,
        'email': 'admin@example.com'
    })
    admin_user.first_name = 'System'
    admin_user.last_name = 'Administrator'
    admin_user.save()

    admin_profile, _ = UserProfile.objects.get_or_create(user=admin_user)
    admin_profile.role = 'ADMIN'
    for field in admin_profile._meta.fields:
        if isinstance(field, django.db.models.BooleanField):
            setattr(admin_profile, field.name, True)
    admin_profile.save()

    Employee.objects.get_or_create(
        user=admin_user,
        defaults={
            'employee_id': 'EMP000',
            'department': dept_objs['HR'],
            'job_title': 'Chief Operations Officer',
            'date_joined': date(2023, 1, 1),
            'mobile': '1234567890',
            'location': 'Headquarters, NY',
            'ctc_stipend': 150000.00,
            'onboarding_status': 'COMPLETED'
        }
    )

    # 4. Employees
    employee_data = [
        ('sarah_connor', 'Sarah', 'Connor', 'EMP001', 'Engineering', 'Senior DevOps Engineer', 120000.00, date(2023, 3, 15)),
        ('john_smith', 'John', 'Smith', 'EMP002', 'Engineering', 'Frontend Lead', 110000.00, date(2023, 5, 20)),
        ('jane_doe', 'Jane', 'Doe', 'EMP003', 'Design', 'Product Designer', 95000.00, date(2024, 1, 10)),
        ('mike_ross', 'Mike', 'Ross', 'EMP004', 'Sales', 'Account Executive', 85000.00, date(2023, 11, 5)),
        ('rachel_zane', 'Rachel', 'Zane', 'EMP005', 'Finance', 'Financial Analyst', 90000.00, date(2024, 2, 14)),
        ('harvey_specter', 'Harvey', 'Specter', 'EMP006', 'HR', 'HR Manager', 105000.00, date(2023, 8, 1)),
        ('louis_litt', 'Louis', 'Litt', 'EMP007', 'Finance', 'Partner', 130000.00, date(2023, 2, 1)),
        ('donna_paulsen', 'Donna', 'Paulsen', 'EMP008', 'HR', 'Executive Assistant', 80000.00, date(2023, 4, 1)),
    ]

    emp_objs = []
    for uname, first, last, emp_id, dname, title, ctc, join_date in employee_data:
        user = User.objects.create_user(uname, f"{uname}@velocity.com", 'pass123')
        user.first_name = first
        user.last_name = last
        user.save()
        
        emp = Employee.objects.create(
            user=user,
            employee_id=emp_id,
            department=dept_objs[dname],
            job_title=title,
            date_joined=join_date,
            mobile=f"98765{random.randint(10000, 99999)}",
            location='Remote',
            ctc_stipend=ctc,
            onboarding_status='COMPLETED',
            birth_date=date(1990, random.randint(1, 12), random.randint(1, 28))
        )
        emp_objs.append(emp)

        # 5. Attendance for the last 10 days
        for i in range(10):
            day = date.today() - timedelta(days=i)
            if day.weekday() < 5: # Monday to Friday
                Attendance.objects.create(
                    employee=emp,
                    date=day,
                    clock_in=timezone.now().replace(year=day.year, month=day.month, day=day.day, hour=9, minute=random.randint(0, 15)),
                    clock_out=timezone.now().replace(year=day.year, month=day.month, day=day.day, hour=18, minute=random.randint(0, 30)),
                    status='PRESENT'
                )

    # 6. Leave Requests
    leave_types = ['SICK', 'CASUAL', 'VACATION']
    statuses = ['PENDING', 'APPROVED', 'REJECTED']
    for _ in range(15):
        emp = random.choice(emp_objs)
        start = date.today() + timedelta(days=random.randint(-20, 20))
        end = start + timedelta(days=random.randint(1, 4))
        LeaveRequest.objects.create(
            employee=emp,
            leave_type=random.choice(leave_types),
            start_date=start,
            end_date=end,
            reason="Medical/Personal reasons",
            status=random.choice(statuses)
        )

    # 7. Recruitment - Job Openings
    jobs = [
        ('Senior React Developer', 'Engineering', 'Lead the frontend development using Next.js 15+'),
        ('Backend Architect', 'Engineering', 'Scale our Django infrastructure'),
        ('UI Designer', 'Design', 'Create beautiful human-centric interfaces'),
        ('Sales Manager', 'Sales', 'Lead our growth in EMEA region'),
        ('HR Generalist', 'HR', 'Manage end-to-end employee lifecycle'),
    ]
    job_objs = []
    for title, dname, desc in jobs:
        job = JobOpening.objects.create(
            title=title,
            department=dept_objs[dname],
            description=desc,
            requirements='Bachelor degree, 5+ years experience',
            location='Hybrid, NY',
            salary_range='100k - 150k',
            status='OPEN'
        )
        job_objs.append(job)

    # 8. Recruitment - Candidates & Applications
    candidates_data = [
        ('Alice', 'Wonderland', 'alice@gmail.com', 'React, Next.js, Tailwind'),
        ('Bob', 'Ross', 'bob@art.com', 'Painting, Design, Calmness'),
        ('Charlie', 'Chaplin', 'charlie@silent.com', 'Performance, Slapstick, Timing'),
        ('David', 'Copperfield', 'david@magic.com', 'Python, Magic, Illusions'),
        ('Eve', 'Online', 'eve@space.com', 'Networking, Security, E-commerce'),
        ('Frank', 'Castle', 'frank@punisher.com', 'Security, Investigation, Strategy'),
    ]
    for first, last, email, skills in candidates_data:
        candidate = Candidate.objects.create(
            first_name=first,
            last_name=last,
            email=email,
            phone='555-0101',
            skills=skills,
            experience_years=random.randint(3, 12)
        )
        
        # Create applications for 1-2 random jobs
        selected_jobs = random.sample(job_objs, random.randint(1, 2))
        for job in selected_jobs:
            app = Application.objects.create(
                job_opening=job,
                candidate=candidate,
                status=random.choice(['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER'])
            )

            if app.status == 'INTERVIEW':
                Interview.objects.create(
                    application=app,
                    interviewer=random.choice(emp_objs),
                    scheduled_at=timezone.now() + timedelta(days=random.randint(1, 10))
                )

    print("\nDEMO DATA SEEDING COMPLETE!")

if __name__ == '__main__':
    seed()
