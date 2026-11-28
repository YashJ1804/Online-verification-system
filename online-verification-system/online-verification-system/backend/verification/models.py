from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("Email address must be provided.")
        email = self.normalize_email(email).lower()
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        extra_fields.setdefault("role", "applicant")
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", "admin")
        extra_fields.setdefault("name", "OVS Administrator")
        return self._create_user(email, password, **extra_fields)


class User(AbstractUser):
    ROLE_CHOICES = [
        ("applicant", "Applicant"),
        ("inspector", "Inspector"),
        ("admin", "Admin"),
    ]

    username = None
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20, blank=True, default="")
    business_name = models.CharField(max_length=200, blank=True, default="")
    address = models.TextField(blank=True, default="")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="applicant")
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return f"{self.name or self.email} ({self.role})"


class Instrument(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Verified", "Verified"),
        ("Rejected", "Rejected"),
    ]

    code = models.CharField(max_length=30, unique=True, blank=True)
    applicant = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="instruments"
    )
    name = models.CharField(max_length=150)
    category = models.CharField(max_length=100)
    make = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    serial = models.CharField(max_length=100)
    capacity = models.DecimalField(max_digits=12, decimal_places=2)
    unit = models.CharField(max_length=20)
    location = models.TextField()
    last_verification_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("applicant", "serial")
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.code:
            ts = int(timezone.now().timestamp() * 1000)
            self.code = f"INS-{str(ts)[-8:]}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.serial})"


class VerificationApplication(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Under Review", "Under Review"),
        ("Inspection Scheduled", "Inspection Scheduled"),
        ("Approved", "Approved"),
        ("Rejected", "Rejected"),
    ]

    reference = models.CharField(max_length=40, unique=True, blank=True)
    applicant = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="applications"
    )
    instrument = models.ForeignKey(
        Instrument, on_delete=models.CASCADE, related_name="applications"
    )
    assigned_inspector = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_inspections",
    )
    application_type = models.CharField(max_length=80)
    preferred_date = models.DateField()
    inspection_address = models.TextField()
    remarks = models.TextField(blank=True, default="")
    status = models.CharField(max_length=40, choices=STATUS_CHOICES, default="Pending")
    inspection_date = models.DateField(null=True, blank=True)
    admin_remarks = models.TextField(blank=True, default="")
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-submitted_at"]

    def save(self, *args, **kwargs):
        if not self.reference:
            year = timezone.now().year
            ts = int(timezone.now().timestamp() * 1000)
            self.reference = f"OVS-{year}-{str(ts)[-6:]}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference} - {self.status}"


class ApplicationDocument(models.Model):
    application = models.ForeignKey(
        VerificationApplication, on_delete=models.CASCADE, related_name="documents"
    )
    file = models.FileField(upload_to="application_docs/")
    name = models.CharField(max_length=255)
    size = models.PositiveIntegerField(default=0)
    content_type = models.CharField(max_length=100, blank=True, default="")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class ApplicationHistory(models.Model):
    application = models.ForeignKey(
        VerificationApplication, on_delete=models.CASCADE, related_name="history"
    )
    status = models.CharField(max_length=40)
    note = models.TextField(blank=True, default="")
    actor_name = models.CharField(max_length=150, blank=True, default="System")
    actor_role = models.CharField(max_length=30, blank=True, default="system")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.application.reference} -> {self.status}"


class InspectionReport(models.Model):
    application = models.OneToOneField(
        VerificationApplication,
        on_delete=models.CASCADE,
        related_name="inspection_report",
    )
    inspector = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="inspection_reports"
    )
    observed_error = models.CharField(max_length=100)
    tolerance_limit = models.CharField(max_length=100)
    passed = models.BooleanField(default=True)
    seal_number = models.CharField(max_length=100, blank=True, default="")
    notes = models.TextField(blank=True, default="")
    photo = models.FileField(upload_to="inspection_photos/", null=True, blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report for {self.application.reference}"


class Certificate(models.Model):
    certificate_number = models.CharField(max_length=50, unique=True, blank=True)
    application = models.OneToOneField(
        VerificationApplication, on_delete=models.CASCADE, related_name="certificate"
    )
    applicant = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="certificates"
    )
    instrument = models.ForeignKey(
        Instrument, on_delete=models.CASCADE, related_name="certificates"
    )
    issue_date = models.DateField()
    valid_until = models.DateField()
    status = models.CharField(max_length=30, default="Active")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.certificate_number:
            year = timezone.now().year
            ts = int(timezone.now().timestamp() * 1000)
            self.certificate_number = f"OVS-CERT-{year}-{str(ts)[-6:]}"
        super().save(*args, **kwargs)

    def __str__(self):
        return self.certificate_number


class Notification(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="notifications"
    )
    title = models.CharField(max_length=150)
    message = models.TextField()
    link = models.CharField(max_length=255, blank=True, default="")
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.email}: {self.title}"
