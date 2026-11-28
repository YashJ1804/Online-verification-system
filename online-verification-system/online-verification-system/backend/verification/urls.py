from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path("auth/register/", views.register_view, name="auth-register"),
    path("auth/login/", views.login_view, name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", views.me_view, name="auth-me"),
    path("track/<str:reference>/", views.track_application_view, name="track-application"),
    path("verify/<str:certificate_number>/", views.verify_certificate_view, name="verify-certificate"),
    path("instruments/", views.instruments_view, name="instruments-list-create"),
    path("instruments/<str:code>/", views.instrument_detail_view, name="instrument-detail"),
    path("applications/", views.applications_view, name="applications-list-create"),
    path("applications/<str:reference>/", views.application_detail_view, name="application-detail"),
    path("certificates/", views.certificates_view, name="certificates-list"),
    path("notifications/", views.notifications_view, name="notifications-list"),
    path("notifications/<int:pk>/read/", views.mark_notification_read, name="notification-read"),
    path("notifications/read-all/", views.mark_all_notifications_read, name="notifications-read-all"),
    path("inspector/assignments/", views.inspector_assignments_view, name="inspector-assignments"),
    path("inspector/assignments/<str:reference>/report/", views.submit_inspection_report_view, name="inspector-report"),
    path("admin/applicants/", views.admin_applicants_view, name="admin-applicants"),
    path("admin/inspectors/", views.admin_inspectors_view, name="admin-inspectors"),
    path("admin/analytics/", views.admin_analytics_view, name="admin-analytics"),
    path("admin/export/applications/", views.export_applications_csv, name="export-applications-csv"),
    path("admin/export/instruments/", views.export_instruments_csv, name="export-instruments-csv"),
]
