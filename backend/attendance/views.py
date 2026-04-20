from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Attendance, LeaveRequest
from .serializers import AttendanceSerializer, LeaveRequestSerializer
from employees.models import Employee

class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer

    def get_queryset(self):
        queryset = Attendance.objects.all().order_by('-date')
        employee_id = self.request.query_params.get('employee', None)
        if employee_id is not None:
            queryset = queryset.filter(employee_id=employee_id)
        return queryset

    @action(detail=False, methods=['post'])
    def mark(self, request):
        user = request.user
        try:
            employee = Employee.objects.get(user=user)
        except Employee.DoesNotExist:
            return Response({"error": "Employee profile not found."}, status=status.HTTP_404_NOT_FOUND)

        today = timezone.now().date()
        attendance, created = Attendance.objects.get_or_create(
            employee=employee,
            date=today,
            defaults={'clock_in': timezone.now(), 'status': 'PRESENT'}
        )

        if not created:
            if not attendance.clock_out:
                attendance.clock_out = timezone.now()
                attendance.save()
                return Response(AttendanceSerializer(attendance).data)
            else:
                return Response({"error": "Already clocked out for today."}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(AttendanceSerializer(attendance).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def today_status(self, request):
        user = request.user
        try:
            employee = Employee.objects.get(user=user)
        except Employee.DoesNotExist:
            return Response({"error": "Employee profile not found."}, status=status.HTTP_404_NOT_FOUND)

        today = timezone.now().date()
        try:
            attendance = Attendance.objects.get(employee=employee, date=today)
            return Response(AttendanceSerializer(attendance).data)
        except Attendance.DoesNotExist:
            return Response({"status": "NOT_MARKED"})

class LeaveRequestViewSet(viewsets.ModelViewSet):
    queryset = LeaveRequest.objects.all()
    serializer_class = LeaveRequestSerializer

    def get_queryset(self):
        queryset = LeaveRequest.objects.all()
        employee = self.request.query_params.get('employee', None)
        if employee is not None:
            queryset = queryset.filter(employee_id=employee)
        return queryset
