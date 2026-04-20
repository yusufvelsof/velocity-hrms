from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import PayrollRecord
from .serializers import PayrollRecordSerializer
from employees.models import Employee
from datetime import datetime

class PayrollViewSet(viewsets.ModelViewSet):
    queryset = PayrollRecord.objects.all().order_by('-year', '-month')
    serializer_class = PayrollRecordSerializer

    @action(detail=False, methods=['post'])
    def generate_monthly(self, request):
        month = request.data.get('month')
        year = request.data.get('year')
        
        if not month or not year:
            return Response({'error': 'Month and year are required'}, status=status.HTTP_400_BAD_REQUEST)
        
        employees = Employee.objects.all()
        created_count = 0
        
        for emp in employees:
            if not PayrollRecord.objects.filter(employee=emp, month=month, year=year).exists():
                PayrollRecord.objects.create(
                    employee=emp,
                    month=month,
                    year=year,
                    base_salary=emp.base_salary,
                    net_salary=emp.base_salary # Initially same as base
                )
                created_count += 1
                
        return Response({'message': f'Generated {created_count} payroll records for {month}/{year}'})
