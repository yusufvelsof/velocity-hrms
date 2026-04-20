from rest_framework import serializers
from .models import PayrollRecord

class PayrollRecordSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.user.get_full_name')
    employee_id_str = serializers.ReadOnlyField(source='employee.employee_id')
    department_name = serializers.ReadOnlyField(source='employee.department.name')

    class Meta:
        model = PayrollRecord
        fields = '__all__'
