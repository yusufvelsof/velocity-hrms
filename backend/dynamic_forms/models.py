from django.db import models

class DynamicForm(models.Model):
    MODULE_CHOICES = [
        ('RECRUITMENT', 'Recruitment'),
        ('EMPLOYEES', 'Employees'),
        ('PAYROLL', 'Payroll'),
        ('ATTENDANCE', 'Attendance'),
        ('GENERAL', 'General'),
    ]
    
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    module = models.CharField(max_length=20, choices=MODULE_CHOICES, default='GENERAL')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.get_module_display()})"

class DynamicFormField(models.Model):
    FIELD_TYPES = [
        ('TEXT', 'Short Text'),
        ('TEXTAREA', 'Long Text'),
        ('NUMBER', 'Number'),
        ('DATE', 'Date'),
        ('SELECT', 'Dropdown'),
        ('CHECKBOX', 'Checkbox'),
        ('FILE', 'File Upload'),
    ]
    
    form = models.ForeignKey(DynamicForm, on_delete=models.CASCADE, related_name='fields')
    label = models.CharField(max_length=100)
    field_type = models.CharField(max_length=20, choices=FIELD_TYPES, default='TEXT')
    is_required = models.BooleanField(default=False)
    options = models.TextField(blank=True, help_text="Comma separated options for dropdowns")
    order = models.IntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.label} ({self.get_field_type_display()})"

class FormResponse(models.Model):
    form = models.ForeignKey(DynamicForm, on_delete=models.CASCADE, related_name='responses')
    object_id = models.PositiveIntegerField(help_text="ID of the record this response belongs to (e.g. Candidate ID)")
    data = models.JSONField()
    submitted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Response for {self.form.name} (Object: {self.object_id})"
