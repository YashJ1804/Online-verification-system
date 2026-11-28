from datetime import date, timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from verification.models import (
    ApplicationHistory,
    Certificate,
    InspectionReport,
    Instrument,
    Notification,
    User,
    VerificationApplication,
)


class Command(BaseCommand):
    help = "Seed demo admin, inspector, applicant, instruments, applications, history, notifications, and certificates."

    def handle(self, *args, **options):
        admin_user, created = User.objects.get_or_create(
            email="admin@ovs.demo",
            defaults={
                "name": "OVS Administrator",
                "role": "admin",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password("Demo@123")
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("Created admin@ovs.demo"))

        inspector_user, ins_created = User.objects.get_or_create(
            email="inspector@ovs.demo",
            defaults={
                "name": "Vikram Mehta",
                "phone": "9811223344",
                "business_name": "OVS Field Metrology Unit",
                "role": "inspector",
            },
        )
        if ins_created:
            inspector_user.set_password("Demo@123")
            inspector_user.save()
            self.stdout.write(self.style.SUCCESS("Created inspector@ovs.demo"))

        applicant, app_created = User.objects.get_or_create(
            email="applicant@ovs.demo",
            defaults={
                "name": "Aarav Sharma",
                "phone": "9876543210",
                "business_name": "Sharma Precision Traders",
                "address": "Plot 14, Industrial Area, Ludhiana, Punjab",
                "role": "applicant",
            },
        )
        if app_created:
            applicant.set_password("Demo@123")
            applicant.save()
            self.stdout.write(self.style.SUCCESS("Created applicant@ovs.demo"))

        ins1, _ = Instrument.objects.get_or_create(
            applicant=applicant,
            serial="ESS-2024-1082",
            defaults={
                "code": "INS-0001",
                "name": "Digital Weighing Scale",
                "category": "Weighing Instrument",
                "make": "Essae",
                "model": "DS-852",
                "capacity": 300,
                "unit": "kg",
                "location": "Ludhiana, Punjab",
                "last_verification_date": date.today() - timedelta(days=30),
                "status": "Verified",
            },
        )

        ins2, _ = Instrument.objects.get_or_create(
            applicant=applicant,
            serial="AV-2024-2091",
            defaults={
                "code": "INS-0002",
                "name": "Electronic Weighbridge",
                "category": "Weighbridge",
                "make": "Avery",
                "model": "AB-500",
                "capacity": 60,
                "unit": "tonne",
                "location": "Ludhiana, Punjab",
                "status": "Pending",
            },
        )

        ins3, _ = Instrument.objects.get_or_create(
            applicant=applicant,
            serial="MET-2025-4410",
            defaults={
                "code": "INS-0003",
                "name": "Digital Platform Scale",
                "category": "Weighing Instrument",
                "make": "Mettler Toledo",
                "model": "PBD655",
                "capacity": 500,
                "unit": "kg",
                "location": "Jalandhar, Punjab",
                "status": "Pending",
            },
        )

        today = timezone.now().date()

        app_approved, _ = VerificationApplication.objects.get_or_create(
            reference="OVS-2026-0010",
            defaults={
                "applicant": applicant,
                "instrument": ins1,
                "assigned_inspector": inspector_user,
                "application_type": "Initial Verification",
                "preferred_date": today - timedelta(days=10),
                "inspection_address": "Plot 14, Industrial Area, Ludhiana, Punjab",
                "remarks": "Standard commercial scale verification.",
                "status": "Approved",
                "inspection_date": today - timedelta(days=5),
                "admin_remarks": "Passed accuracy tolerance checks.",
            },
        )

        app_scheduled, _ = VerificationApplication.objects.get_or_create(
            reference="OVS-2026-0011",
            defaults={
                "applicant": applicant,
                "instrument": ins2,
                "assigned_inspector": inspector_user,
                "application_type": "Renewal Verification",
                "preferred_date": today + timedelta(days=5),
                "inspection_address": "Plot 14, Industrial Area, Ludhiana, Punjab",
                "remarks": "Annual weighbridge renewal.",
                "status": "Inspection Scheduled",
                "inspection_date": today + timedelta(days=7),
                "admin_remarks": "Inspector assigned for site visit.",
            },
        )

        app_review, _ = VerificationApplication.objects.get_or_create(
            reference="OVS-2026-0012",
            defaults={
                "applicant": applicant,
                "instrument": ins3,
                "application_type": "Initial Verification",
                "preferred_date": today + timedelta(days=10),
                "inspection_address": "Unit 4, Focal Point, Jalandhar, Punjab",
                "remarks": "Newly installed platform scale.",
                "status": "Under Review",
                "admin_remarks": "Reviewing submitted specifications.",
            },
        )

        # Ensure audit history exists for seeded applications
        if not app_approved.history.exists():
            ApplicationHistory.objects.bulk_create([
                ApplicationHistory(
                    application=app_approved,
                    status="Pending",
                    note="Application submitted for Digital Weighing Scale.",
                    actor_name=applicant.name,
                    actor_role="applicant",
                ),
                ApplicationHistory(
                    application=app_approved,
                    status="Inspection Scheduled",
                    note=f"Inspection scheduled (Inspector: {inspector_user.name}).",
                    actor_name=admin_user.name,
                    actor_role="admin",
                ),
                ApplicationHistory(
                    application=app_approved,
                    status="Approved",
                    note="Passed accuracy tolerance checks. Certificate issued.",
                    actor_name=admin_user.name,
                    actor_role="admin",
                ),
            ])

        if not app_scheduled.history.exists():
            ApplicationHistory.objects.bulk_create([
                ApplicationHistory(
                    application=app_scheduled,
                    status="Pending",
                    note="Application submitted for Electronic Weighbridge.",
                    actor_name=applicant.name,
                    actor_role="applicant",
                ),
                ApplicationHistory(
                    application=app_scheduled,
                    status="Inspection Scheduled",
                    note=f"Inspector assigned: {inspector_user.name}.",
                    actor_name=admin_user.name,
                    actor_role="admin",
                ),
            ])

        if not app_review.history.exists():
            ApplicationHistory.objects.bulk_create([
                ApplicationHistory(
                    application=app_review,
                    status="Pending",
                    note="Application submitted for Digital Platform Scale.",
                    actor_name=applicant.name,
                    actor_role="applicant",
                ),
                ApplicationHistory(
                    application=app_review,
                    status="Under Review",
                    note="Reviewing submitted specifications.",
                    actor_name=admin_user.name,
                    actor_role="admin",
                ),
            ])

        InspectionReport.objects.get_or_create(
            application=app_approved,
            defaults={
                "inspector": inspector_user,
                "observed_error": "+0.02 kg",
                "tolerance_limit": "±0.05 kg",
                "passed": True,
                "seal_number": "SEAL-PB-2026-884",
                "notes": "Zero-point and corner-load tests passed within Class III limits.",
            },
        )

        Certificate.objects.get_or_create(
            application=app_approved,
            defaults={
                "certificate_number": "OVS-CERT-2026-0010",
                "applicant": applicant,
                "instrument": ins1,
                "issue_date": today - timedelta(days=5),
                "valid_until": today + timedelta(days=360),
                "status": "Active",
            },
        )

        if not Notification.objects.filter(user=applicant).exists():
            Notification.objects.create(
                user=applicant,
                title="Certificate Issued",
                message="Certificate OVS-CERT-2026-0010 is ready for download.",
                link="/applicant/certificates",
            )
            Notification.objects.create(
                user=applicant,
                title="Inspection Scheduled",
                message="Electronic Weighbridge (OVS-2026-0011) is scheduled for inspection.",
                link="/applicant/applications",
            )

        if not Notification.objects.filter(user=inspector_user).exists():
            Notification.objects.create(
                user=inspector_user,
                title="New Inspection Assigned",
                message="OVS-2026-0011 (Electronic Weighbridge) is assigned to you.",
                link="/inspector/assignments",
            )

        self.stdout.write(self.style.SUCCESS("Demo data seeded successfully."))
