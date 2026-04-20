import os
import django
from django.utils import timezone
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from employees.models import Employee, Department
from recruitment.models import JobOpening, Candidate, Application, Interview

def seed_recruitment():
    # Get IT department
    it_dept = Department.objects.get(name='IT')
    
    # Create Job Openings
    job1, _ = JobOpening.objects.get_or_create(
        title='Frontend React Developer',
        department=it_dept,
        defaults={
            'description': 'We are looking for a skilled React developer.',
            'requirements': '3+ years experience, Next.js, Tailwind CSS.',
            'location': 'Remote / New York',
            'salary_range': '$80k - $120k',
            'status': 'OPEN'
        }
    )

    job2, _ = JobOpening.objects.get_or_create(
        title='Python Backend Engineer',
        department=it_dept,
        defaults={
            'description': 'Join our backend team to build scalable APIs.',
            'requirements': 'Django, PostgreSQL, AWS.',
            'location': 'Austin, TX',
            'salary_range': '$90k - $130k',
            'status': 'OPEN'
        }
    )

    # Create Candidates
    c1, _ = Candidate.objects.get_or_create(
        email='alice@example.com',
        defaults={
            'first_name': 'Alice',
            'last_name': 'Wonderland',
            'phone': '555-0101',
            'skills': 'React, TypeScript, CSS',
            'experience_years': 4
        }
    )

    c2, _ = Candidate.objects.get_or_create(
        email='bob@example.com',
        defaults={
            'first_name': 'Bob',
            'last_name': 'Builder',
            'phone': '555-0102',
            'skills': 'Python, Django, Docker',
            'experience_years': 5
        }
    )

    # Create Applications
    a1, _ = Application.objects.get_or_create(
        job_opening=job1,
        candidate=c1,
        defaults={'status': 'INTERVIEW'}
    )

    a2, _ = Application.objects.get_or_create(
        job_opening=job2,
        candidate=c2,
        defaults={'status': 'SCREENING'}
    )

    # Create Interview
    interviewer = Employee.objects.filter(department=it_dept).first()
    if interviewer:
        Interview.objects.get_or_create(
            application=a1,
            interviewer=interviewer,
            defaults={
                'scheduled_at': timezone.now() + timedelta(days=2),
                'meeting_link': 'https://zoom.us/j/123456789'
            }
        )

    print("Successfully seeded recruitment data.")

if __name__ == '__main__':
    seed_recruitment()
