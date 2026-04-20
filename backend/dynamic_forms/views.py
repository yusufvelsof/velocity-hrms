from rest_framework import viewsets
from .models import DynamicForm, FormResponse
from .serializers import DynamicFormSerializer, FormResponseSerializer

class DynamicFormViewSet(viewsets.ModelViewSet):
    queryset = DynamicForm.objects.all()
    serializer_class = DynamicFormSerializer

    def get_queryset(self):
        queryset = DynamicForm.objects.all()
        module = self.request.query_params.get('module')
        if module:
            queryset = queryset.filter(module=module)
        return queryset

class FormResponseViewSet(viewsets.ModelViewSet):
    queryset = FormResponse.objects.all()
    serializer_class = FormResponseSerializer

    def get_queryset(self):
        queryset = FormResponse.objects.all()
        form_id = self.request.query_params.get('form')
        object_id = self.request.query_params.get('object_id')
        if form_id:
            queryset = queryset.filter(form_id=form_id)
        if object_id:
            queryset = queryset.filter(object_id=object_id)
        return queryset
