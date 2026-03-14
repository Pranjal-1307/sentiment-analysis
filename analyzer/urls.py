"""
URL configuration for the analyzer app.
"""

from django.urls import path
from . import views

app_name = 'analyzer'

urlpatterns = [
    path('', views.home, name='home'),
    path('analyze/', views.analyze_page, name='analyze'),
    path('api/analyze/', views.analyze_api, name='analyze_api'),
    path('history/', views.history_page, name='history'),
    path('api/clear-history/', views.clear_history, name='clear_history'),
    path('dashboard/', views.dashboard_page, name='dashboard'),
    path('about/', views.about_page, name='about'),
]
