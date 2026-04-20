from rest_framework import serializers
from .models import Employee, Department, Education, EmergencyContact, Dependent, Document, Asset, ExitDetail
from django.contrib.auth.models import User

class UserBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']

class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = '__all__'

class EmergencyContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmergencyContact
        fields = '__all__'

class DependentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dependent
        fields = '__all__'

class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = '__all__'

class AssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Asset
        fields = '__all__'

class ExitDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExitDetail
        fields = '__all__'

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'

class EmployeeSerializer(serializers.ModelSerializer):
    user = UserBriefSerializer(read_only=True)
    department_name = serializers.ReadOnlyField(source='department.name')
    reporting_to_name = serializers.ReadOnlyField(source='reporting_to.user.get_full_name')
    
    # Nested Read Data
    education = EducationSerializer(many=True, read_only=True)
    emergency_contacts = EmergencyContactSerializer(many=True, read_only=True)
    dependents = DependentSerializer(many=True, read_only=True)
    documents = DocumentSerializer(many=True, read_only=True)
    assets = AssetSerializer(many=True, read_only=True)
    exit_details = ExitDetailSerializer(read_only=True)
    
    # Calculated Fields
    experience_years = serializers.ReadOnlyField()
    age = serializers.ReadOnlyField()

    # Nested Write Support
    first_name = serializers.CharField(write_only=True)
    last_name = serializers.CharField(write_only=True)
    email = serializers.CharField(write_only=True)
    username = serializers.CharField(write_only=True)

    class Meta:
        model = Employee
        fields = '__all__'
        extra_kwargs = {'user': {'required': False}}

    def create(self, validated_data):
        first_name = validated_data.pop('first_name')
        last_name = validated_data.pop('last_name')
        email = validated_data.pop('email')
        username = validated_data.pop('username')

        user = User.objects.create(
            username=username,
            email=email,
            first_name=first_name,
            last_name=last_name
        )
        user.set_password('VelHR123!') 
        user.save()

        employee = Employee.objects.create(user=user, **validated_data)
        return employee
