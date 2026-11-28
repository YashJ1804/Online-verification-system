from datetime import date, timedelta

from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from verification.models import (
    ApplicationHistory,
    Certificate,
    InspectionReport,
    Instrument,
    Notification,
    User,
    VerificationApplication,
)


class OVSWorkflowTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            email="admin@ovs.local", password="DemoPassword123"
        )
        self.inspector = User.objects.create_user(
            email="inspector@ovs.local",
            password="DemoPassword123",
            name="Field Inspector",
            role="inspector",
        )
        self.applicant_payload = {
            "name": "Test Applicant",
            "email": "tester@example.com",
            "phone": "9876543210",
            "businessName": "Test Scales Ltd",
            "password": "Password123",
        }

    def test_full_flagship_verification_lifecycle(self):
        # 1. Register applicant
        res = self.client.post(
            reverse("auth-register"), self.applicant_payload, format="json"
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        applicant_token = res.data["access"]

        # 2. Register instrument
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {applicant_token}")
        ins_res = self.client.post(
            reverse("instruments-list-create"),
            {
                "name": "Lab Balance",
                "category": "Weighing Instrument",
                "make": "Sartorius",
                "model": "ENT-200",
                "serial": "SAR-9988",
                "capacity": 5,
                "unit": "kg",
                "location": "Chandigarh",
            },
            format="json",
        )
        self.assertEqual(ins_res.status_code, status.HTTP_201_CREATED)
        ins_code = ins_res.data["id"]

        # 3. Submit application with file upload
        doc = SimpleUploadedFile("calibration.pdf", b"%PDF-1.4 test", content_type="application/pdf")
        app_res = self.client.post(
            reverse("applications-list-create"),
            {
                "instrumentId": ins_code,
                "type": "Initial Verification",
                "preferredDate": (date.today() + timedelta(days=3)).isoformat(),
                "inspectionAddress": "Sector 17, Chandigarh",
                "remarks": "Please inspect morning slot.",
                "documents": doc,
            },
            format="multipart",
        )
        self.assertEqual(app_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(app_res.data["documents"]), 1)
        ref = app_res.data["reference"]

        # 4. Public tracking includes audit history
        self.client.credentials()
        track_res = self.client.get(reverse("track-application", args=[ref]))
        self.assertEqual(track_res.status_code, status.HTTP_200_OK)
        self.assertEqual(track_res.data["status"], "Pending")
        self.assertEqual(len(track_res.data["history"]), 1)

        # 5. Admin logs in, schedules inspection & assigns inspector
        login_res = self.client.post(
            reverse("auth-login"),
            {"email": "admin@ovs.local", "password": "DemoPassword123"},
            format="json",
        )
        admin_token = login_res.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_token}")

        sched_res = self.client.patch(
            reverse("application-detail", args=[ref]),
            {
                "status": "Inspection Scheduled",
                "inspectionDate": (date.today() + timedelta(days=4)).isoformat(),
                "assignedInspectorId": self.inspector.id,
                "adminRemarks": "Assigned to field unit.",
            },
            format="json",
        )
        self.assertEqual(sched_res.status_code, status.HTTP_200_OK)

        # 6. Inspector logs in, views assignment, and submits calibration report
        ins_login = self.client.post(
            reverse("auth-login"),
            {"email": "inspector@ovs.local", "password": "DemoPassword123"},
            format="json",
        )
        inspector_token = ins_login.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {inspector_token}")

        assign_res = self.client.get(reverse("inspector-assignments"))
        self.assertEqual(assign_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(assign_res.data), 1)

        report_res = self.client.post(
            reverse("inspector-report", args=[ref]),
            {
                "observedError": "0.01 kg",
                "toleranceLimit": "0.05 kg",
                "passed": True,
                "sealNumber": "SEAL-101",
                "notes": "Calibration verified.",
            },
            format="json",
        )
        self.assertEqual(report_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(InspectionReport.objects.filter(application__reference=ref).exists())

        # 7. Admin approves application -> Certificate issued & Instrument Verified
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_token}")
        approve_res = self.client.patch(
            reverse("application-detail", args=[ref]),
            {"status": "Approved", "adminRemarks": "Verified on site."},
            format="json",
        )
        self.assertEqual(approve_res.status_code, status.HTTP_200_OK)

        cert = Certificate.objects.get(application__reference=ref)
        self.assertEqual(Instrument.objects.get(code=ins_code).status, "Verified")
        self.assertGreaterEqual(
            ApplicationHistory.objects.filter(application__reference=ref).count(), 4
        )
        self.assertTrue(Notification.objects.filter(user__email="tester@example.com").exists())

        # 8. Public QR verification endpoint returns Active
        self.client.credentials()
        verify_res = self.client.get(
            reverse("verify-certificate", args=[cert.certificate_number])
        )
        self.assertEqual(verify_res.status_code, status.HTTP_200_OK)
        self.assertTrue(verify_res.data["valid"])
        self.assertEqual(verify_res.data["computedStatus"], "Active")

        # 9. Admin analytics & CSV export
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_token}")
        analytics_res = self.client.get(reverse("admin-analytics"))
        self.assertEqual(analytics_res.status_code, status.HTTP_200_OK)
        self.assertIn("monthly", analytics_res.data)
        csv_res = self.client.get(reverse("export-applications-csv"))
        self.assertEqual(csv_res.status_code, status.HTTP_200_OK)
        self.assertIn("text/csv", csv_res["Content-Type"])

    def test_role_based_access_control(self):
        reg = self.client.post(
            reverse("auth-register"), self.applicant_payload, format="json"
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {reg.data['access']}")

        self.assertEqual(
            self.client.get(reverse("admin-analytics")).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.get(reverse("admin-applicants")).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.get(reverse("inspector-assignments")).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_expired_and_invalid_certificate_verification(self):
        applicant = User.objects.create_user(
            email="exp@example.com", password="Password123", name="Exp User"
        )
        ins = Instrument.objects.create(
            applicant=applicant,
            name="Old Scale",
            category="Weighing Instrument",
            make="Essae",
            model="E-10",
            serial="EXP-001",
            capacity=50,
            unit="kg",
            location="Delhi",
            status="Verified",
        )
        app = VerificationApplication.objects.create(
            applicant=applicant,
            instrument=ins,
            application_type="Initial Verification",
            preferred_date=date.today(),
            inspection_address="Delhi",
            status="Approved",
        )
        cert = Certificate.objects.create(
            application=app,
            applicant=applicant,
            instrument=ins,
            issue_date=date.today() - timedelta(days=400),
            valid_until=date.today() - timedelta(days=35),
            status="Active",
        )

        exp_res = self.client.get(
            reverse("verify-certificate", args=[cert.certificate_number])
        )
        self.assertEqual(exp_res.status_code, status.HTTP_200_OK)
        self.assertFalse(exp_res.data["valid"])
        self.assertEqual(exp_res.data["computedStatus"], "Expired")

        invalid_res = self.client.get(
            reverse("verify-certificate", args=["OVS-CERT-DOES-NOT-EXIST"])
        )
        self.assertEqual(invalid_res.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(invalid_res.data["computedStatus"], "Invalid")

    def test_jwt_refresh_and_profile_update(self):
        reg = self.client.post(
            reverse("auth-register"), self.applicant_payload, format="json"
        )
        refresh_token = reg.data["refresh"]

        refresh_res = self.client.post(
            reverse("auth-refresh"), {"refresh": refresh_token}, format="json"
        )
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresh_res.data)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh_res.data['access']}")
        me_res = self.client.patch(
            reverse("auth-me"),
            {"name": "Updated Name", "address": "New Sector 22"},
            format="json",
        )
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["name"], "Updated Name")
        self.assertEqual(me_res.data["address"], "New Sector 22")

    def test_duplicate_serial_and_rejected_application(self):
        reg = self.client.post(
            reverse("auth-register"), self.applicant_payload, format="json"
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {reg.data['access']}")

        payload = {
            "name": "Scale A",
            "category": "Weighing Instrument",
            "make": "Avery",
            "model": "M1",
            "serial": "DUP-123",
            "capacity": 100,
            "unit": "kg",
            "location": "Pune",
        }
        first = self.client.post(reverse("instruments-list-create"), payload, format="json")
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        dup = self.client.post(reverse("instruments-list-create"), payload, format="json")
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

        app_res = self.client.post(
            reverse("applications-list-create"),
            {
                "instrumentId": first.data["id"],
                "type": "Initial Verification",
                "preferredDate": (date.today() + timedelta(days=2)).isoformat(),
                "inspectionAddress": "Pune",
            },
            format="json",
        )
        ref = app_res.data["reference"]

        admin_login = self.client.post(
            reverse("auth-login"),
            {"email": "admin@ovs.local", "password": "DemoPassword123"},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_login.data['access']}")
        rej = self.client.patch(
            reverse("application-detail", args=[ref]),
            {"status": "Rejected", "adminRemarks": "Calibration failed."},
            format="json",
        )
        self.assertEqual(rej.status_code, status.HTTP_200_OK)
        self.assertEqual(Instrument.objects.get(code=first.data["id"]).status, "Rejected")
