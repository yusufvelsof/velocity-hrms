from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, CompanySettings
from employees.models import Employee

class CompanySettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanySettings
        fields = ['organization_name', 'system_language', 'timezone']

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            'role', 
            'can_view_employees', 'can_manage_employees',
            'can_view_attendance', 'can_manage_attendance',
            'can_view_leave', 'can_manage_leave',
            'can_view_helpdesk', 'can_view_expense',
            'can_view_files', 'can_view_tasks',
            'can_view_reports',
            'can_manage_payroll', 'can_edit_profile',
            'can_view_jobs', 'can_manage_jobs',
            'can_view_candidates', 'can_manage_candidates',
            'can_schedule_interviews', 'can_view_departments'
        ]

class EmployeeBriefSerializer(serializers.ModelSerializer):
    department_name = serializers.ReadOnlyField(source='department.name')
    class Meta:
        model = Employee
        fields = ['id', 'employee_id', 'job_title', 'department_name', 'mobile', 'location', 'date_joined']

class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    employee_profile = EmployeeBriefSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'profile', 'employee_profile']
