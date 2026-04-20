from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import date

class Department(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name

class Employee(models.Model):
    # Basic Info
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='employee_profile')
    employee_id = models.CharField(max_length=20, unique=True)
    onboarding_status = models.CharField(max_length=20, choices=[
        ('PENDING', 'Pending'),
        ('IN_PROCESS', 'In-Process'),
        ('COMPLETED', 'Completed')
    ], default='PENDING')
    nick_name = models.CharField(max_length=50, blank=True)
    notes = models.TextField(blank=True)

    # Compensation Details
    has_joining_bonus = models.BooleanField(default=False)
    joining_bonus_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    compensation_docs_submitted = models.BooleanField(default=False)
    compensation_doc = models.FileField(upload_to='employee_docs/compensation/', null=True, blank=True)
    joined_as = models.CharField(max_length=20, choices=[('FRESHER', 'Fresher'), ('EXPERIENCED', 'Experienced')], default='FRESHER')
    ctc_stipend = models.DecimalField(max_digits=12, decimal_places=2, default=0, help_text="CTC for experienced, Stipend for fresher")
    revised_ctc_range = models.CharField(max_length=100, blank=True)
    revision_period_months = models.IntegerField(null=True, blank=True)
    revised_ctc = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    variable_pay = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    variable_pay_period = models.CharField(max_length=50, blank=True)

    # Work Details
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, related_name='employees')
    reporting_to = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='subordinates')
    job_title = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=[('ACTIVE', 'Active'), ('INACTIVE', 'Inactive')], default='ACTIVE')
    employee_type = models.CharField(max_length=50, blank=True) # Full-time, Contract, etc.
    role = models.CharField(max_length=50, blank=True)
    secondary_reporting = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='secondary_subordinates')
    location = models.CharField(max_length=100, blank=True)
    date_joined = models.DateField()
    date_of_confirmation = models.DateField(null=True, blank=True)
    work_contact = models.CharField(max_length=15, blank=True)

    # Personal
    mobile = models.CharField(max_length=15, blank=True)
    aadhaar_no = models.CharField(max_length=12, blank=True)
    pan_no = models.CharField(max_length=10, blank=True)
    personal_email = models.EmailField(blank=True)
    birth_date = models.DateField(null=True, blank=True)
    marital_status = models.CharField(max_length=20, blank=True)
    gender = models.CharField(max_length=20, blank=True)
    blood_group = models.CharField(max_length=5, blank=True)
    is_experienced = models.BooleanField(default=False)
    previous_company_details = models.TextField(blank=True)
    about_me = models.TextField(blank=True)

    def __str__(self):
        return f"{self.user.first_name} {self.user.last_name} ({self.employee_id})"

    @property
    def experience_years(self):
        delta = date.today() - self.date_joined
        return round(delta.days / 365.25, 2)

    @property
    def age(self):
        if not self.birth_date: return None
        today = date.today()
        return today.year - self.birth_date.year - ((today.month, today.day) < (self.birth_date.month, self.birth_date.day))

class Education(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='education')
    school_name = models.CharField(max_length=200)
    degree_diploma = models.CharField(max_length=100)
    stream = models.CharField(max_length=100)
    date_of_completion = models.DateField()
    percentage = models.DecimalField(max_digits=5, decimal_places=2)
    certificate = models.FileField(upload_to='employee_docs/education/', null=True, blank=True)
    notes = models.TextField(blank=True)

class EmergencyContact(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='emergency_contacts')
    contact_person = models.CharField(max_length=100)
    relationship = models.CharField(max_length=50)
    mobile = models.CharField(max_length=15)

class Dependent(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='dependents')
    name = models.CharField(max_length=100)
    relation = models.CharField(max_length=50)
    dob = models.DateField()

class Document(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='documents')
    document_name = models.CharField(max_length=100)
    file = models.FileField(upload_to='employee_docs/personal/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

class Asset(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.SET_NULL, null=True, blank=True, related_name='assets')
    asset_name = models.CharField(max_length=100)
    asset_id = models.CharField(max_length=50, unique=True)
    assigned_date = models.DateField()
    return_date = models.DateField(null=True, blank=True)

class ExitDetail(models.Model):
    employee = models.OneToOneField(Employee, on_delete=models.CASCADE, related_name='exit_details')
    exit_date = models.DateField()
    reason_for_exit = models.TextField()
    is_resignation = models.BooleanField(default=True)
    cleared_all_dues = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
