from rest_framework import serializers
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


class UserSerializer(serializers.ModelSerializer):
    businessName = serializers.CharField(source="business_name", required=False, allow_blank=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "name",
            "email",
            "phone",
            "businessName",
            "address",
            "role",
            "createdAt",
        ]
        read_only_fields = ["id", "email", "role", "createdAt"]


class RegisterSerializer(serializers.ModelSerializer):
    businessName = serializers.CharField(source="business_name", required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["name", "email", "phone", "businessName", "address", "password"]

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def create(self, validated_data):
        password = validated_data.pop("password")
        return User.objects.create_user(password=password, role="applicant", **validated_data)


class InstrumentSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="code", read_only=True)
    dbId = serializers.IntegerField(source="pk", read_only=True)
    applicantEmail = serializers.EmailField(source="applicant.email", read_only=True)
    applicantName = serializers.CharField(source="applicant.name", read_only=True)
    lastVerificationDate = serializers.DateField(
        source="last_verification_date", required=False, allow_null=True
    )
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = Instrument
        fields = [
            "id",
            "dbId",
            "name",
            "category",
            "make",
            "model",
            "serial",
            "capacity",
            "unit",
            "location",
            "lastVerificationDate",
            "status",
            "applicantEmail",
            "applicantName",
            "createdAt",
        ]
        read_only_fields = ["id", "dbId", "applicantEmail", "applicantName", "createdAt"]


class ApplicationDocumentSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = ApplicationDocument
        fields = ["id", "name", "size", "content_type", "url"]

    def get_url(self, obj):
        request = self.context.get("request")
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return obj.file.url if obj.file else ""


class ApplicationHistorySerializer(serializers.ModelSerializer):
    actorName = serializers.CharField(source="actor_name", read_only=True)
    actorRole = serializers.CharField(source="actor_role", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = ApplicationHistory
        fields = ["id", "status", "note", "actorName", "actorRole", "createdAt"]


class InspectionReportSerializer(serializers.ModelSerializer):
    inspectorName = serializers.CharField(source="inspector.name", read_only=True)
    inspectorEmail = serializers.EmailField(source="inspector.email", read_only=True)
    observedError = serializers.CharField(source="observed_error")
    toleranceLimit = serializers.CharField(source="tolerance_limit")
    sealNumber = serializers.CharField(source="seal_number", required=False, allow_blank=True)
    photoUrl = serializers.SerializerMethodField()
    submittedAt = serializers.DateTimeField(source="submitted_at", read_only=True)

    class Meta:
        model = InspectionReport
        fields = [
            "id",
            "inspectorName",
            "inspectorEmail",
            "observedError",
            "toleranceLimit",
            "passed",
            "sealNumber",
            "notes",
            "photoUrl",
            "submittedAt",
        ]

    def get_photoUrl(self, obj):
        if not obj.photo:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.photo.url) if request else obj.photo.url


class VerificationApplicationSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="reference", read_only=True)
    dbId = serializers.IntegerField(source="pk", read_only=True)
    referenceNumber = serializers.CharField(source="reference", read_only=True)
    applicantEmail = serializers.EmailField(source="applicant.email", read_only=True)
    applicantName = serializers.CharField(source="applicant.name", read_only=True)
    instrumentId = serializers.CharField(source="instrument.code", read_only=True)
    instrumentName = serializers.CharField(source="instrument.name", read_only=True)
    instrument = serializers.CharField(source="instrument.name", read_only=True)
    instrumentSerial = serializers.CharField(source="instrument.serial", read_only=True)
    assignedInspectorId = serializers.IntegerField(
        source="assigned_inspector.id", read_only=True, allow_null=True
    )
    assignedInspectorName = serializers.CharField(
        source="assigned_inspector.name", read_only=True, default=""
    )
    assignedInspectorEmail = serializers.EmailField(
        source="assigned_inspector.email", read_only=True, default=""
    )
    type = serializers.CharField(source="application_type")
    applicationType = serializers.CharField(source="application_type", read_only=True)
    preferredDate = serializers.DateField(source="preferred_date")
    inspectionAddress = serializers.CharField(source="inspection_address")
    inspectionDate = serializers.DateField(
        source="inspection_date", required=False, allow_null=True
    )
    adminRemarks = serializers.CharField(
        source="admin_remarks", required=False, allow_blank=True
    )
    submittedAt = serializers.DateTimeField(source="submitted_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    documents = ApplicationDocumentSerializer(many=True, read_only=True)
    history = ApplicationHistorySerializer(many=True, read_only=True)
    inspectionReport = InspectionReportSerializer(
        source="inspection_report", read_only=True
    )

    class Meta:
        model = VerificationApplication
        fields = [
            "id",
            "dbId",
            "reference",
            "referenceNumber",
            "applicantEmail",
            "applicantName",
            "instrumentId",
            "instrumentName",
            "instrument",
            "instrumentSerial",
            "assignedInspectorId",
            "assignedInspectorName",
            "assignedInspectorEmail",
            "type",
            "applicationType",
            "preferredDate",
            "inspectionAddress",
            "remarks",
            "status",
            "inspectionDate",
            "adminRemarks",
            "documents",
            "history",
            "inspectionReport",
            "submittedAt",
            "updatedAt",
        ]


class CertificateSerializer(serializers.ModelSerializer):
    certificateNumber = serializers.CharField(source="certificate_number", read_only=True)
    applicationId = serializers.CharField(source="application.reference", read_only=True)
    referenceNumber = serializers.CharField(source="application.reference", read_only=True)
    applicantId = serializers.IntegerField(source="applicant.id", read_only=True)
    applicantEmail = serializers.EmailField(source="applicant.email", read_only=True)
    applicantName = serializers.CharField(source="applicant.name", read_only=True)
    instrumentName = serializers.CharField(source="instrument.name", read_only=True)
    instrumentType = serializers.CharField(source="application.application_type", read_only=True)
    serialNumber = serializers.CharField(source="instrument.serial", read_only=True)
    issueDate = serializers.DateField(source="issue_date", read_only=True)
    validUntil = serializers.DateField(source="valid_until", read_only=True)

    class Meta:
        model = Certificate
        fields = [
            "id",
            "certificateNumber",
            "applicationId",
            "referenceNumber",
            "applicantId",
            "applicantEmail",
            "applicantName",
            "instrumentName",
            "instrumentType",
            "serialNumber",
            "issueDate",
            "validUntil",
            "status",
        ]


class NotificationSerializer(serializers.ModelSerializer):
    isRead = serializers.BooleanField(source="is_read")
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = Notification
        fields = ["id", "title", "message", "link", "isRead", "createdAt"]
