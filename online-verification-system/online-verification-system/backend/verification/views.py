import csv
from datetime import timedelta

from django.contrib.auth import authenticate
from django.db import IntegrityError, transaction
from django.db.models import Count, Q
from django.db.models.functions import TruncMonth
from django.http import HttpResponse
from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema, inline_serializer
from rest_framework import permissions, serializers as drf_serializers, status
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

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
from .serializers import (
    ApplicationHistorySerializer,
    CertificateSerializer,
    InspectionReportSerializer,
    InstrumentSerializer,
    NotificationSerializer,
    RegisterSerializer,
    UserSerializer,
    VerificationApplicationSerializer,
)


def _tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }


def _is_admin(user):
    return getattr(user, "role", "") == "admin"


def _is_inspector(user):
    return getattr(user, "role", "") == "inspector"


def _log_history(app, status_value, note="", actor=None):
    ApplicationHistory.objects.create(
        application=app,
        status=status_value,
        note=note,
        actor_name=actor.name if actor else "System",
        actor_role=actor.role if actor else "system",
    )


def _notify(user, title, message, link=""):
    if user:
        Notification.objects.create(
            user=user, title=title, message=message, link=link
        )


def _paginate_if_requested(request, queryset, serializer_cls):
    if request.query_params.get("page"):
        paginator = PageNumberPagination()
        paginator.page_size = int(request.query_params.get("page_size", 10))
        page = paginator.paginate_queryset(queryset, request)
        serializer = serializer_cls(page, many=True, context={"request": request})
        return paginator.get_paginated_response(serializer.data)
    serializer = serializer_cls(queryset, many=True, context={"request": request})
    return Response(serializer.data)


@extend_schema(
    request=RegisterSerializer,
    responses={201: UserSerializer},
    tags=["Auth"],
)
@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if not serializer.is_valid():
        first_err = next(iter(serializer.errors.values()))[0]
        return Response(
            {"message": str(first_err), "errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = serializer.save()
    _notify(
        user,
        "Welcome to OVS",
        "Your applicant account is ready. Register an instrument to begin verification.",
        "/applicant/instruments/new",
    )
    return Response(
        {"user": UserSerializer(user).data, **_tokens_for_user(user)},
        status=status.HTTP_201_CREATED,
    )


@extend_schema(
    request=inline_serializer(
        name="LoginRequest",
        fields={
            "email": drf_serializers.EmailField(),
            "password": drf_serializers.CharField(),
        },
    ),
    responses={200: UserSerializer},
    tags=["Auth"],
)
@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""

    if not email or not password:
        return Response(
            {"message": "Please enter your email and password."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(request, email=email, password=password)
    if not user:
        return Response(
            {"message": "Invalid email or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    return Response({"user": UserSerializer(user).data, **_tokens_for_user(user)})


@extend_schema(
    request=UserSerializer,
    responses={200: UserSerializer},
    tags=["Auth"],
)
@api_view(["GET", "PATCH"])
def me_view(request):
    if request.method == "GET":
        return Response(UserSerializer(request.user).data)

    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    serializer.save()
    return Response(serializer.data)


@extend_schema(
    responses={200: OpenApiTypes.OBJECT},
    tags=["Public"],
)
@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def track_application_view(request, reference):
    ref = reference.strip().upper()
    app = (
        VerificationApplication.objects.select_related("instrument")
        .prefetch_related("history")
        .filter(reference__iexact=ref)
        .first()
    )
    if not app:
        return Response(
            {"message": f"No application found with reference {ref}."},
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {
            "reference": app.reference,
            "status": app.status,
            "instrument": app.instrument.name,
            "applicationType": app.application_type,
            "submittedAt": app.submitted_at,
            "inspectionDate": app.inspection_date,
            "history": ApplicationHistorySerializer(app.history.all(), many=True).data,
        }
    )


@extend_schema(
    responses={200: OpenApiTypes.OBJECT},
    tags=["Public"],
)
@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def verify_certificate_view(request, certificate_number):
    cert_num = certificate_number.strip().upper()
    cert = (
        Certificate.objects.select_related("application", "applicant", "instrument")
        .filter(certificate_number__iexact=cert_num)
        .first()
    )
    if not cert:
        return Response(
            {
                "valid": False,
                "computedStatus": "Invalid",
                "message": f"No certificate found matching {cert_num}.",
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    today = timezone.now().date()
    is_expired = cert.valid_until < today or cert.status != "Active"
    computed_status = "Expired" if is_expired else "Active"

    data = CertificateSerializer(cert).data
    data["valid"] = not is_expired
    data["computedStatus"] = computed_status
    data["make"] = cert.instrument.make
    data["model"] = cert.instrument.model
    data["capacity"] = f"{cert.instrument.capacity} {cert.instrument.unit}"
    data["location"] = cert.instrument.location
    return Response(data)


@extend_schema(
    methods=["GET"],
    operation_id="instruments_list",
    parameters=[
        OpenApiParameter("search", OpenApiTypes.STR, required=False),
        OpenApiParameter("status", OpenApiTypes.STR, required=False),
        OpenApiParameter("page", OpenApiTypes.INT, required=False),
    ],
    responses={200: InstrumentSerializer(many=True)},
    tags=["Instruments"],
)
@extend_schema(
    methods=["POST"],
    operation_id="instruments_create",
    request=InstrumentSerializer,
    responses={201: InstrumentSerializer},
    tags=["Instruments"],
)
@api_view(["GET", "POST"])
def instruments_view(request):
    if request.method == "GET":
        qs = (
            Instrument.objects.select_related("applicant").all()
            if _is_admin(request.user)
            else Instrument.objects.select_related("applicant").filter(
                applicant=request.user
            )
        )
        search = (request.query_params.get("search") or "").strip()
        status_filter = (request.query_params.get("status") or "").strip()
        if search:
            qs = qs.filter(
                Q(code__icontains=search)
                | Q(name__icontains=search)
                | Q(make__icontains=search)
                | Q(model__icontains=search)
                | Q(serial__icontains=search)
                | Q(location__icontains=search)
                | Q(applicant__email__icontains=search)
            )
        if status_filter and status_filter != "All":
            qs = qs.filter(status=status_filter)

        return _paginate_if_requested(request, qs, InstrumentSerializer)

    data = request.data.copy()
    if data.get("lastVerificationDate") == "":
        data["lastVerificationDate"] = None

    serializer = InstrumentSerializer(data=data)
    if not serializer.is_valid():
        first_err = next(iter(serializer.errors.values()))[0]
        return Response(
            {"message": str(first_err), "errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serial = (serializer.validated_data.get("serial") or "").strip()
    if Instrument.objects.filter(applicant=request.user, serial__iexact=serial).exists():
        return Response(
            {"message": "An instrument with this serial number is already registered."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        with transaction.atomic():
            instrument = serializer.save(applicant=request.user, status="Pending")
    except IntegrityError:
        return Response(
            {"message": "An instrument with this serial number is already registered."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    return Response(
        InstrumentSerializer(instrument).data, status=status.HTTP_201_CREATED
    )


@extend_schema(
    methods=["GET"],
    operation_id="instruments_retrieve_by_code",
    responses={200: InstrumentSerializer},
    tags=["Instruments"],
)
@extend_schema(
    methods=["PATCH"],
    operation_id="instruments_update_status",
    request=inline_serializer(
        name="InstrumentStatusUpdate",
        fields={"status": drf_serializers.ChoiceField(choices=["Pending", "Verified", "Rejected"])},
    ),
    responses={200: InstrumentSerializer},
    tags=["Instruments"],
)
@api_view(["GET", "PATCH"])
def instrument_detail_view(request, code):
    instrument = Instrument.objects.select_related("applicant").filter(code=code).first()
    if not instrument:
        return Response(
            {"message": "Instrument not found."}, status=status.HTTP_404_NOT_FOUND
        )

    if not _is_admin(request.user) and instrument.applicant != request.user:
        return Response(
            {"message": "Permission denied."}, status=status.HTTP_403_FORBIDDEN
        )

    if request.method == "GET":
        return Response(InstrumentSerializer(instrument).data)

    if not _is_admin(request.user):
        return Response(
            {"message": "Only administrators can update instrument status."},
            status=status.HTTP_403_FORBIDDEN,
        )

    new_status = request.data.get("status")
    if new_status not in dict(Instrument.STATUS_CHOICES):
        return Response(
            {"message": "Invalid status value."}, status=status.HTTP_400_BAD_REQUEST
        )

    instrument.status = new_status
    instrument.save(update_fields=["status"])
    return Response(InstrumentSerializer(instrument).data)


@extend_schema(
    methods=["GET"],
    operation_id="applications_list",
    parameters=[
        OpenApiParameter("search", OpenApiTypes.STR, required=False),
        OpenApiParameter("status", OpenApiTypes.STR, required=False),
        OpenApiParameter("page", OpenApiTypes.INT, required=False),
    ],
    responses={200: VerificationApplicationSerializer(many=True)},
    tags=["Applications"],
)
@extend_schema(
    methods=["POST"],
    operation_id="applications_create",
    request=OpenApiTypes.OBJECT,
    responses={201: VerificationApplicationSerializer},
    tags=["Applications"],
)
@api_view(["GET", "POST"])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def applications_view(request):
    if request.method == "GET":
        qs = (
            VerificationApplication.objects.select_related(
                "applicant", "instrument", "assigned_inspector"
            )
            .prefetch_related("documents", "history", "inspection_report")
            .all()
            if _is_admin(request.user)
            else VerificationApplication.objects.select_related(
                "applicant", "instrument", "assigned_inspector"
            )
            .prefetch_related("documents", "history", "inspection_report")
            .filter(applicant=request.user)
        )
        search = (request.query_params.get("search") or "").strip()
        status_filter = (request.query_params.get("status") or "").strip()
        if search:
            qs = qs.filter(
                Q(reference__icontains=search)
                | Q(instrument__name__icontains=search)
                | Q(instrument__serial__icontains=search)
                | Q(applicant__email__icontains=search)
            )
        if status_filter and status_filter not in ("All", "All Statuses"):
            qs = qs.filter(status=status_filter)

        return _paginate_if_requested(request, qs, VerificationApplicationSerializer)

    instrument_code = request.data.get("instrumentId")
    instrument = Instrument.objects.filter(
        code=instrument_code, applicant=request.user
    ).first()
    if not instrument:
        return Response(
            {"message": "Selected instrument could not be found in your account."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    preferred_date = request.data.get("preferredDate")
    inspection_address = (request.data.get("inspectionAddress") or "").strip()
    application_type = request.data.get("type") or "Initial Verification"
    remarks = (request.data.get("remarks") or "").strip()

    if not preferred_date or not inspection_address:
        return Response(
            {"message": "Please provide your preferred date and inspection address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    app = VerificationApplication.objects.create(
        applicant=request.user,
        instrument=instrument,
        application_type=application_type,
        preferred_date=preferred_date,
        inspection_address=inspection_address,
        remarks=remarks,
        status="Pending",
    )

    for uploaded in request.FILES.getlist("documents"):
        ApplicationDocument.objects.create(
            application=app,
            file=uploaded,
            name=uploaded.name,
            size=uploaded.size,
            content_type=getattr(uploaded, "content_type", "") or "",
        )

    _log_history(
        app,
        "Pending",
        f"Application submitted for {instrument.name} ({application_type}).",
        actor=request.user,
    )
    _notify(
        request.user,
        "Application Submitted",
        f"Your application {app.reference} has been received and is pending review.",
        "/applicant/applications",
    )

    return Response(
        VerificationApplicationSerializer(app, context={"request": request}).data,
        status=status.HTTP_201_CREATED,
    )


@extend_schema(
    methods=["GET"],
    operation_id="applications_retrieve_by_ref",
    responses={200: VerificationApplicationSerializer},
    tags=["Applications"],
)
@extend_schema(
    methods=["PATCH"],
    operation_id="applications_review",
    request=inline_serializer(
        name="ApplicationReviewRequest",
        fields={
            "status": drf_serializers.CharField(),
            "inspectionDate": drf_serializers.DateField(required=False, allow_null=True),
            "assignedInspectorId": drf_serializers.IntegerField(required=False, allow_null=True),
            "adminRemarks": drf_serializers.CharField(required=False, allow_blank=True),
        },
    ),
    responses={200: VerificationApplicationSerializer},
    tags=["Applications"],
)
@api_view(["GET", "PATCH"])
def application_detail_view(request, reference):
    app = (
        VerificationApplication.objects.select_related(
            "applicant", "instrument", "assigned_inspector"
        )
        .prefetch_related("documents", "history", "inspection_report")
        .filter(reference=reference)
        .first()
    )
    if not app:
        return Response(
            {"message": "Application not found."}, status=status.HTTP_404_NOT_FOUND
        )

    if (
        not _is_admin(request.user)
        and app.applicant != request.user
        and app.assigned_inspector != request.user
    ):
        return Response(
            {"message": "Permission denied."}, status=status.HTTP_403_FORBIDDEN
        )

    if request.method == "GET":
        return Response(
            VerificationApplicationSerializer(app, context={"request": request}).data
        )

    if not _is_admin(request.user):
        return Response(
            {"message": "Only administrators can review applications."},
            status=status.HTTP_403_FORBIDDEN,
        )

    new_status = request.data.get("status", app.status)
    inspection_date = request.data.get("inspectionDate", app.inspection_date)
    admin_remarks = request.data.get("adminRemarks", app.admin_remarks)
    inspector_id = request.data.get("assignedInspectorId")

    if new_status not in dict(VerificationApplication.STATUS_CHOICES):
        return Response(
            {"message": "Invalid status value."}, status=status.HTTP_400_BAD_REQUEST
        )

    if new_status == "Inspection Scheduled" and not inspection_date:
        return Response(
            {"message": "Please select an inspection date."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if inspector_id is not None:
        if inspector_id == "" or inspector_id is False:
            app.assigned_inspector = None
        else:
            inspector = User.objects.filter(id=inspector_id, role="inspector").first()
            if not inspector:
                return Response(
                    {"message": "Selected inspector not found."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            app.assigned_inspector = inspector

    app.status = new_status
    app.inspection_date = inspection_date or None
    app.admin_remarks = admin_remarks
    app.save()

    history_note = admin_remarks or f"Status updated to {new_status}."
    if new_status == "Inspection Scheduled" and app.assigned_inspector:
        history_note = (
            f"Inspection scheduled for {app.inspection_date} "
            f"(Inspector: {app.assigned_inspector.name}). {admin_remarks}".strip()
        )
        _notify(
            app.assigned_inspector,
            "New Inspection Assigned",
            f"You are assigned to inspect {app.instrument.name} ({app.reference}) on {app.inspection_date}.",
            "/inspector/assignments",
        )

    _log_history(app, new_status, history_note, actor=request.user)

    if new_status == "Approved":
        today = timezone.now().date()
        valid_until = today + timedelta(days=365)

        cert, _ = Certificate.objects.update_or_create(
            application=app,
            defaults={
                "applicant": app.applicant,
                "instrument": app.instrument,
                "issue_date": today,
                "valid_until": valid_until,
                "status": "Active",
            },
        )
        app.instrument.status = "Verified"
        app.instrument.last_verification_date = today
        app.instrument.save(update_fields=["status", "last_verification_date"])
        _notify(
            app.applicant,
            "Application Approved & Certificate Issued",
            f"Application {app.reference} is approved. Certificate {cert.certificate_number} is now ready.",
            "/applicant/certificates",
        )
    elif new_status == "Rejected":
        app.instrument.status = "Rejected"
        app.instrument.save(update_fields=["status"])
        _notify(
            app.applicant,
            "Application Rejected",
            f"Application {app.reference} was rejected. {admin_remarks}".strip(),
            "/applicant/applications",
        )
    else:
        _notify(
            app.applicant,
            f"Application {new_status}",
            f"Application {app.reference} status is now {new_status}.",
            "/applicant/applications",
        )

    return Response(
        VerificationApplicationSerializer(app, context={"request": request}).data
    )


@extend_schema(responses={200: CertificateSerializer(many=True)}, tags=["Certificates"])
@api_view(["GET"])
def certificates_view(request):
    qs = (
        Certificate.objects.select_related(
            "application", "applicant", "instrument"
        ).all()
        if _is_admin(request.user)
        else Certificate.objects.select_related(
            "application", "applicant", "instrument"
        ).filter(applicant=request.user)
    )
    return Response(CertificateSerializer(qs, many=True).data)


@extend_schema(responses={200: UserSerializer(many=True)}, tags=["Admin"])
@api_view(["GET"])
def admin_applicants_view(request):
    if not _is_admin(request.user):
        return Response(
            {"message": "Admin access required."}, status=status.HTTP_403_FORBIDDEN
        )

    applicants = (
        User.objects.filter(role="applicant")
        .prefetch_related("instruments", "applications__instrument")
        .order_by("-created_at")
    )

    data = []
    for applicant in applicants:
        user_data = UserSerializer(applicant).data
        user_data["instruments"] = InstrumentSerializer(
            applicant.instruments.all(), many=True
        ).data
        user_data["applications"] = VerificationApplicationSerializer(
            applicant.applications.all(), many=True, context={"request": request}
        ).data
        data.append(user_data)

    return Response(data)


@extend_schema(responses={200: UserSerializer(many=True)}, tags=["Admin"])
@api_view(["GET"])
def admin_inspectors_view(request):
    if not _is_admin(request.user):
        return Response(
            {"message": "Admin access required."}, status=status.HTTP_403_FORBIDDEN
        )
    inspectors = User.objects.filter(role="inspector").order_by("name")
    return Response(UserSerializer(inspectors, many=True).data)


@extend_schema(responses={200: OpenApiTypes.OBJECT}, tags=["Admin"])
@api_view(["GET"])
def admin_analytics_view(request):
    if not _is_admin(request.user):
        return Response(
            {"message": "Admin access required."}, status=status.HTTP_403_FORBIDDEN
        )

    apps = VerificationApplication.objects.all()
    instruments = Instrument.objects.all()

    monthly_qs = (
        apps.annotate(month=TruncMonth("submitted_at"))
        .values("month")
        .annotate(
            total=Count("id"),
            approved=Count("id", filter=Q(status="Approved")),
            rejected=Count("id", filter=Q(status="Rejected")),
        )
        .order_by("month")
    )
    monthly = [
        {
            "month": item["month"].strftime("%b %Y") if item["month"] else "Unknown",
            "total": item["total"],
            "approved": item["approved"],
            "rejected": item["rejected"],
        }
        for item in monthly_qs
    ]

    status_counts = (
        apps.values("status").annotate(count=Count("id")).order_by("-count")
    )
    by_status = [
        {"name": item["status"], "value": item["count"]} for item in status_counts
    ]

    category_counts = (
        instruments.values("category").annotate(count=Count("id")).order_by("-count")
    )
    by_category = [
        {"category": item["category"] or "Other", "count": item["count"]}
        for item in category_counts
    ]

    decided = apps.filter(status__in=["Approved", "Rejected"])
    avg_turnaround_hours = 0.0
    if decided.exists():
        total_hours = sum(
            max((a.updated_at - a.submitted_at).total_seconds() / 3600.0, 0.0)
            for a in decided
        )
        avg_turnaround_hours = round(total_hours / decided.count(), 1)

    return Response(
        {
            "monthly": monthly,
            "byStatus": by_status,
            "byCategory": by_category,
            "avgTurnaroundHours": avg_turnaround_hours,
        }
    )


@extend_schema(responses={200: OpenApiTypes.BINARY}, tags=["Admin"])
@api_view(["GET"])
def export_applications_csv(request):
    if not _is_admin(request.user):
        return Response(
            {"message": "Admin access required."}, status=status.HTTP_403_FORBIDDEN
        )

    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="ovs-applications.csv"'
    writer = csv.writer(response)
    writer.writerow(
        [
            "Reference",
            "Applicant Name",
            "Applicant Email",
            "Instrument",
            "Serial Number",
            "Type",
            "Status",
            "Preferred Date",
            "Inspection Date",
            "Inspector",
            "Submitted At",
        ]
    )
    for app in VerificationApplication.objects.select_related(
        "applicant", "instrument", "assigned_inspector"
    ).all():
        writer.writerow(
            [
                app.reference,
                app.applicant.name,
                app.applicant.email,
                app.instrument.name,
                app.instrument.serial,
                app.application_type,
                app.status,
                app.preferred_date,
                app.inspection_date or "",
                app.assigned_inspector.name if app.assigned_inspector else "",
                app.submitted_at.strftime("%Y-%m-%d %H:%M"),
            ]
        )
    return response


@extend_schema(responses={200: OpenApiTypes.BINARY}, tags=["Admin"])
@api_view(["GET"])
def export_instruments_csv(request):
    if not _is_admin(request.user):
        return Response(
            {"message": "Admin access required."}, status=status.HTTP_403_FORBIDDEN
        )

    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="ovs-instruments.csv"'
    writer = csv.writer(response)
    writer.writerow(
        [
            "Code",
            "Name",
            "Category",
            "Make",
            "Model",
            "Serial",
            "Capacity",
            "Unit",
            "Location",
            "Status",
            "Applicant Email",
        ]
    )
    for ins in Instrument.objects.select_related("applicant").all():
        writer.writerow(
            [
                ins.code,
                ins.name,
                ins.category,
                ins.make,
                ins.model,
                ins.serial,
                ins.capacity,
                ins.unit,
                ins.location,
                ins.status,
                ins.applicant.email,
            ]
        )
    return response


@extend_schema(responses={200: VerificationApplicationSerializer(many=True)}, tags=["Inspector"])
@api_view(["GET"])
def inspector_assignments_view(request):
    if not _is_inspector(request.user) and not _is_admin(request.user):
        return Response(
            {"message": "Inspector access required."}, status=status.HTTP_403_FORBIDDEN
        )

    qs = (
        VerificationApplication.objects.select_related(
            "applicant", "instrument", "assigned_inspector"
        )
        .prefetch_related("documents", "history", "inspection_report")
        .filter(assigned_inspector=request.user)
        if _is_inspector(request.user)
        else VerificationApplication.objects.select_related(
            "applicant", "instrument", "assigned_inspector"
        )
        .prefetch_related("documents", "history", "inspection_report")
        .filter(assigned_inspector__isnull=False)
    )
    return Response(
        VerificationApplicationSerializer(
            qs, many=True, context={"request": request}
        ).data
    )


@extend_schema(
    request=InspectionReportSerializer,
    responses={201: InspectionReportSerializer},
    tags=["Inspector"],
)
@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def submit_inspection_report_view(request, reference):
    if not _is_inspector(request.user) and not _is_admin(request.user):
        return Response(
            {"message": "Inspector access required."}, status=status.HTTP_403_FORBIDDEN
        )

    app = (
        VerificationApplication.objects.select_related("applicant", "instrument")
        .filter(reference=reference)
        .first()
    )
    if not app:
        return Response(
            {"message": "Application not found."}, status=status.HTTP_404_NOT_FOUND
        )

    if _is_inspector(request.user) and app.assigned_inspector != request.user:
        return Response(
            {"message": "You are not assigned to this application."},
            status=status.HTTP_403_FORBIDDEN,
        )

    observed_error = (request.data.get("observedError") or "").strip()
    tolerance_limit = (request.data.get("toleranceLimit") or "").strip()
    passed_raw = request.data.get("passed", True)
    passed = (
        passed_raw
        if isinstance(passed_raw, bool)
        else str(passed_raw).lower() in ("true", "1", "yes")
    )
    seal_number = (request.data.get("sealNumber") or "").strip()
    notes = (request.data.get("notes") or "").strip()
    photo = request.FILES.get("photo")

    if not observed_error or not tolerance_limit:
        return Response(
            {"message": "Observed error and tolerance limit are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    defaults = {
        "inspector": request.user,
        "observed_error": observed_error,
        "tolerance_limit": tolerance_limit,
        "passed": passed,
        "seal_number": seal_number,
        "notes": notes,
    }
    if photo:
        defaults["photo"] = photo

    report, _ = InspectionReport.objects.update_or_create(
        application=app, defaults=defaults
    )

    result_label = "Passed" if passed else "Failed"
    _log_history(
        app,
        app.status,
        f"Field inspection report submitted ({result_label}, Error: {observed_error} / Limit: {tolerance_limit}).",
        actor=request.user,
    )

    for admin_user in User.objects.filter(role="admin"):
        _notify(
            admin_user,
            "Inspection Report Submitted",
            f"{request.user.name} submitted an inspection report ({result_label}) for {app.reference}.",
            "/admin/applications",
        )

    return Response(
        InspectionReportSerializer(report, context={"request": request}).data,
        status=status.HTTP_201_CREATED,
    )


@extend_schema(responses={200: NotificationSerializer(many=True)}, tags=["Notifications"])
@api_view(["GET"])
def notifications_view(request):
    qs = Notification.objects.filter(user=request.user)[:30]
    unread_count = Notification.objects.filter(user=request.user, is_read=False).count()
    return Response(
        {
            "unreadCount": unread_count,
            "results": NotificationSerializer(qs, many=True).data,
        }
    )


@extend_schema(request=None, responses={200: NotificationSerializer}, tags=["Notifications"])
@api_view(["PATCH"])
def mark_notification_read(request, pk):
    notif = Notification.objects.filter(pk=pk, user=request.user).first()
    if not notif:
        return Response(
            {"message": "Notification not found."}, status=status.HTTP_404_NOT_FOUND
        )
    notif.is_read = True
    notif.save(update_fields=["is_read"])
    return Response(NotificationSerializer(notif).data)


@extend_schema(request=None, responses={200: OpenApiTypes.OBJECT}, tags=["Notifications"])
@api_view(["POST"])
def mark_all_notifications_read(request):
    Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
    return Response({"success": True})
