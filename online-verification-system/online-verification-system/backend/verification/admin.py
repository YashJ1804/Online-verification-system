from django.contrib import admin
from .models import (
    ApplicationDocument,
    ApplicationHistory,
    Certificate,
    InspectionReport,
    Instrument,
    Notification,
    User,
    VerificationApplication,
)

admin.site.register(User)
admin.site.register(Instrument)
admin.site.register(VerificationApplication)
admin.site.register(ApplicationDocument)
admin.site.register(ApplicationHistory)
admin.site.register(InspectionReport)
admin.site.register(Certificate)
admin.site.register(Notification)
