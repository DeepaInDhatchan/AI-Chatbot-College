from django.urls import path
from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("api/health/", views.health, name="health"),
    path("api/chat/", views.chat_api, name="chat_api"),
    path("api/chat/history/", views.history_api, name="history_api"),
]
