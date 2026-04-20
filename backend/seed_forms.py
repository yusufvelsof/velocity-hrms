import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from dynamic_forms.models import DynamicForm, DynamicFormField

def seed_forms():
    # 1. Interview Feedback Form
    f1, _ = DynamicForm.objects.get_or_create(
        name="Interview Feedback",
        module="RECRUITMENT",
        description="Standard evaluation form for interviewers"
    )
    DynamicFormField.objects.get_or_create(form=f1, label="Overall Rating (1-10)", field_type="NUMBER", is_required=True, order=1)
    DynamicFormField.objects.get_or_create(form=f1, label="Technical Proficiency", field_type="TEXTAREA", is_required=True, order=2)
    DynamicFormField.objects.get_or_create(form=f1, label="Cultural Fit", field_type="TEXTAREA", is_required=True, order=3)
    DynamicFormField.objects.get_or_create(form=f1, label="Recommendation", field_type="SELECT", options="Strong Hire, Hire, No Hire, Strong No Hire", is_required=True, order=4)

    # 2. Onboarding Checklist
    f2, _ = DynamicForm.objects.get_or_create(
        name="Employee Onboarding",
        module="EMPLOYEES",
        description="Checklist for new joiners"
    )
    DynamicFormField.objects.get_or_create(form=f2, label="Laptop/IT Equipment Issued", field_type="CHECKBOX", order=1)
    DynamicFormField.objects.get_or_create(form=f2, label="Email & Slack Access Created", field_type="CHECKBOX", order=2)
    DynamicFormField.objects.get_or_create(form=f2, label="Bank Account Details Submitted", field_type="CHECKBOX", order=3)
    DynamicFormField.objects.get_or_create(form=f2, label="Initial Induction Completed", field_type="CHECKBOX", order=4)

    # 3. Performance Review
    f3, _ = DynamicForm.objects.get_or_create(
        name="Annual Performance Review",
        module="EMPLOYEES",
        description="Yearly evaluation of employee performance"
    )
    DynamicFormField.objects.get_or_create(form=f3, label="Key Achievements", field_type="TEXTAREA", is_required=True, order=1)
    DynamicFormField.objects.get_or_create(form=f3, label="Core Competencies Rating", field_type="SELECT", options="Exceptional, Proficient, Developing, Needs Improvement", is_required=True, order=2)
    DynamicFormField.objects.get_or_create(form=f3, label="Future Goals", field_type="TEXTAREA", order=3)

    # 4. Expense Claim
    f4, _ = DynamicForm.objects.get_or_create(
        name="Expense Reimbursement",
        module="PAYROLL",
        description="Form for claiming business expenses"
    )
    DynamicFormField.objects.get_or_create(form=f4, label="Expense Category", field_type="SELECT", options="Travel, Meals, Office Supplies, Client Entertainment, Other", is_required=True, order=1)
    DynamicFormField.objects.get_or_create(form=f4, label="Total Amount", field_type="NUMBER", is_required=True, order=2)
    DynamicFormField.objects.get_or_create(form=f4, label="Receipt Upload", field_type="FILE", is_required=True, order=3)
    DynamicFormField.objects.get_or_create(form=f4, label="Additional Notes", field_type="TEXTAREA", order=4)

    print("All required forms seeded successfully!")

if __name__ == "__main__":
    seed_forms()
