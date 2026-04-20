from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.utils import timezone
from employees.models import Employee
from .models import JobOpening, Candidate, Application, Interview
from .serializers import JobOpeningSerializer, CandidateSerializer, ApplicationSerializer, InterviewSerializer

class JobOpeningViewSet(viewsets.ModelViewSet):
    queryset = JobOpening.objects.all()
    serializer_class = JobOpeningSerializer

    @action(detail=True, methods=['get'])
    def applications(self, request, pk=None):
        job = self.get_object()
        applications = job.applications.all()
        serializer = ApplicationSerializer(applications, many=True)
        return Response(serializer.data)

class CandidateViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.all()
    serializer_class = CandidateSerializer

class ApplicationViewSet(viewsets.ModelViewSet):
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer

    @action(detail=True, methods=['post'])
    def hire(self, request, pk=None):
        application = self.get_object()
        
        if application.status == 'HIRED':
            return Response({'error': 'Candidate already hired'}, status=status.HTTP_400_BAD_REQUEST)
            
        candidate = application.candidate
        job = application.job_opening
        
        # 1. Create User
        username = f"{candidate.first_name.lower()}{candidate.last_name.lower()}{candidate.id}"
        user = User.objects.create_user(
            username=username,
            email=candidate.email,
            first_name=candidate.first_name,
            last_name=candidate.last_name,
            password=User.objects.make_random_password()
        )
        
        # 2. Create Employee
        # Simple ID generation: EMP + timestamp or count
        employee_id = f"EMP{timezone.now().strftime('%y%m%d%H%M')}"
        
        base_salary = request.data.get('base_salary', 50000)
        
        employee = Employee.objects.create(
            user=user,
            employee_id=employee_id,
            department=job.department,
            job_title=job.title,
            date_joined=timezone.now().date(),
            phone_number=candidate.phone,
            resume=candidate.resume,
            base_salary=base_salary
        )
        
        # 3. Update application status
        application.status = 'HIRED'
        application.save()
        
        return Response({
            'message': f'Candidate {candidate} successfully hired as Employee {employee_id}',
            'employee_id': employee_id,
            'user_id': user.id
        })

class InterviewViewSet(viewsets.ModelViewSet):
    queryset = Interview.objects.all()
    serializer_class = InterviewSerializer
