from rest_framework import serializers
from .models import Attendance, LeaveRequest

class AttendanceSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()

    class Meta:
        model = Attendance
        fields = '__all__'

    def get_employee_name(self, obj):
        full_name = obj.employee.user.get_full_name()
        return full_name if full_name else obj.employee.user.username

class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()

    class Meta:
        model = LeaveRequest
        fields = '__all__'

    def get_employee_name(self, obj):
        full_name = obj.employee.user.get_full_name()
        return full_name if full_name else obj.employee.user.username
