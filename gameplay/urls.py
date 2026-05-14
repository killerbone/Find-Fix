from django.urls import path
from . import views

app_name = 'gameplay'

urlpatterns = [
    path('', views.home, name='home'),
    path('level1/', views.level1, name='level1'),
    path('level2/', views.level2, name='level2'),
    path('level3/', views.level3, name='level3'),
    path('level4/', views.level4, name='level4'),
    path('level5/', views.level5, name='level5'),
    path('result/', views.result, name='result'),
]
