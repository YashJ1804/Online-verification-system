import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardCheck, CheckCircle2, Clock, ArrowRight } from "lucide-react";
import apiClient from "../../api/client";

export default function InspectorDashboard() {
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/inspector/assignments/")
      .then((res) => {
        if (!cancelled) setAssignments(res.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const pendingReports = assignments.filter((a) => !a.inspectionReport).length;
  const completedReports = assignments.filter((a) => !!a.inspectionReport).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-700 p-6 text-white md:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
          Field Metrology Operations
        </p>
        <h1 className="mt-2 text-2xl font-bold md:text-3xl">
          Inspector Control Panel
        </h1>
        <p className="mt-2 max-w-xl text-sm text-emerald-100">
          Review scheduled site visits, log calibration readings, and submit field
          verification reports for administrator approval.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Assigned</p>
            <ClipboardCheck className="text-emerald-600" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{assignments.length}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pending Field Report</p>
            <Clock className="text-amber-600" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-amber-600">{pendingReports}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Reports Submitted</p>
            <CheckCircle2 className="text-green-600" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-green-600">{completedReports}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Upcoming Site Inspections</h2>
            <p className="mt-1 text-xs text-slate-500">
              Submit calibration findings directly from the field
            </p>
          </div>
          <Link
            to="/inspector/assignments"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
          >
            Open Assignments <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {assignments.slice(0, 5).map((app) => (
            <div
              key={app.reference}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {app.reference} · {app.instrumentName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {app.inspectionAddress} · Scheduled: {app.inspectionDate || "TBD"}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  app.inspectionReport
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {app.inspectionReport ? "Report Submitted" : "Awaiting Inspection"}
              </span>
            </div>
          ))}
          {assignments.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No inspections assigned yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

