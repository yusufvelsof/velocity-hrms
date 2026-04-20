from rest_framework import serializers
from .models import DynamicForm, DynamicFormField, FormResponse

class DynamicFormFieldSerializer(serializers.ModelSerializer):
    class Meta:
        model = DynamicFormField
        fields = ['id', 'label', 'field_type', 'is_required', 'options', 'order']

class DynamicFormSerializer(serializers.ModelSerializer):
    fields = DynamicFormFieldSerializer(many=True)

    class Meta:
        model = DynamicForm
        fields = ['id', 'name', 'description', 'module', 'is_active', 'fields', 'created_at', 'updated_at']

    def create(self, validated_data):
        fields_data = validated_data.pop('fields')
        form = DynamicForm.objects.create(**validated_data)
        for field_data in fields_data:
            DynamicFormField.objects.create(form=form, **field_data)
        return form

    def update(self, instance, validated_data):
        fields_data = validated_data.pop('fields', None)
        instance.name = validated_data.get('name', instance.name)
        instance.description = validated_data.get('description', instance.description)
        instance.module = validated_data.get('module', instance.module)
        instance.is_active = validated_data.get('is_active', instance.is_active)
        instance.save()

        if fields_data is not None:
            # Simple approach: delete and recreate fields
            instance.fields.all().delete()
            for field_data in fields_data:
                DynamicFormField.objects.create(form=instance, **field_data)
        
        return instance

class FormResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = FormResponse
        fields = ['id', 'form', 'object_id', 'data', 'submitted_at']
