from rest_framework import serializers
from .models import JobOpening, Candidate, Application, Interview

class JobOpeningSerializer(serializers.ModelSerializer):
    department_name = serializers.ReadOnlyField(source='department.name')
    applications_count = serializers.IntegerField(source='applications.count', read_only=True)

    class Meta:
        model = JobOpening
        fields = '__all__'

class CandidateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Candidate
        fields = '__all__'

class ApplicationSerializer(serializers.ModelSerializer):
    candidate_name = serializers.ReadOnlyField(source='candidate.__str__')
    job_title = serializers.ReadOnlyField(source='job_opening.title')

    class Meta:
        model = Application
        fields = '__all__'

class InterviewSerializer(serializers.ModelSerializer):
    interviewer_name = serializers.ReadOnlyField(source='interviewer.user.get_full_name')
    candidate_name = serializers.ReadOnlyField(source='application.candidate.__str__')
    job_title = serializers.ReadOnlyField(source='application.job_opening.title')

    class Meta:
        model = Interview
        fields = '__all__'
