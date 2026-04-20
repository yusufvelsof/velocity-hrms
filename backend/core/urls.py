"""
URL configuration for core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from users.views import MeView, UserViewSet, CompanySettingsView
from dynamic_forms.views import DynamicFormViewSet, FormResponseViewSet
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'forms', DynamicFormViewSet)
router.register(r'form-responses', FormResponseViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/users/me/', MeView.as_view(), name='me'),
    path('api/settings/', CompanySettingsView.as_view(), name='company_settings'),
    path('api/', include(router.urls)),
    path('api/', include('employees.urls')),
    path('api/attendance/', include('attendance.urls')),
    path('api/recruitment/', include('recruitment.urls')),
    path('api/payroll/', include('payroll.urls')),
]
