
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  ClipboardList,
  CalendarDays,
  FileText,
  X,
  Eye,
  Filter,
} from "lucide-react";
import apiClient from "../../api/client";
import StatusTimeline from "../../components/StatusTimeline";

const statusOptions = [
  "All Statuses",
  "Pending",
  "Under Review",
  "Inspection Scheduled",
  "Approved",
  "Rejected",
];

const formatSubmitted = (app) => {
  if (app.submitted) return app.submitted;
  if (!app.submittedAt) return "—";
  return new Date(app.submittedAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    "Under Review": "bg-blue-50 text-blue-700",
    "Inspection Scheduled": "bg-purple-50 text-purple-700",
    Approved: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "Pending"}
    </span>
  );
}

function ApplicationDetails({ application, onClose }) {
  if (!application) return null;

  const documents = application.documents || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <p className="text-xs font-medium text-gray-500">Application Details</p>
            <h2 className="mt-1 text-lg font-bold text-gray-900">
              {application.id}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-gray-500">Current Status</p>
              <div className="mt-2">
                <StatusBadge status={application.status} />
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500">Submitted On</p>
              <p className="mt-2 text-sm font-semibold text-gray-800">
                {formatSubmitted(application)}
              </p>
            </div>
          </div>

          <section>
            <h3 className="border-b pb-2 text-sm font-bold text-gray-900">
              Application Information
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Application Type</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {application.type || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Instrument</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {application.instrument || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Instrument Serial Number</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {application.instrumentSerial || "Not available"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Preferred Inspection Date</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {application.preferredDate || "Not specified"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-gray-500">Inspection Address</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {application.inspectionAddress || "Not provided"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-gray-500">Additional Remarks</p>
                <p className="mt-1 text-sm text-gray-700">
                  {application.remarks || "No additional remarks"}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="border-b pb-2 text-sm font-bold text-gray-900">
              Supporting Documents
            </h3>
            {documents.length > 0 ? (
              <div className="mt-3 space-y-2">
                {documents.map((document, index) => (
                  <div
                    key={`${document.name}-${index}`}
                    className="flex items-center gap-3 rounded-lg border p-3"
                  >
                    <FileText className="text-blue-800" size={19} />
                    <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                      {document.name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {document.size
                        ? `${(document.size / 1024).toFixed(0)} KB`
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-500">
                No supporting documents were attached.
              </p>
            )}
          </section>

          {application.inspectionReport && (
            <section className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
              <h3 className="text-sm font-bold text-emerald-950">
                Field Inspection Report
              </h3>
              <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                <p>
                  <span className="text-gray-500">Inspector:</span>{" "}
                  <span className="font-semibold text-gray-800">
                    {application.inspectionReport.inspectorName}
                  </span>
                </p>
                <p>
                  <span className="text-gray-500">Result:</span>{" "}
                  <span className="font-semibold text-gray-800">
                    {application.inspectionReport.passed ? "Passed" : "Failed"}
                  </span>
                </p>
                <p>
                  <span className="text-gray-500">Observed Error:</span>{" "}
                  <span className="font-semibold text-gray-800">
                    {application.inspectionReport.observedError}
                  </span>
                </p>
                <p>
                  <span className="text-gray-500">Tolerance Limit:</span>{" "}
                  <span className="font-semibold text-gray-800">
                    {application.inspectionReport.toleranceLimit}
                  </span>
                </p>
              </div>
              {application.inspectionReport.notes && (
                <p className="mt-2 text-xs text-gray-700">
                  {application.inspectionReport.notes}
                </p>
              )}
            </section>
          )}

          <section>
            <h3 className="mb-3 border-b pb-2 text-sm font-bold text-gray-900">
              Audit Trail &amp; Status History
            </h3>
            <StatusTimeline history={application.history} />
          </section>

          <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-950">
              Application Reference
            </p>
            <p className="mt-1 text-sm text-blue-800">{application.id}</p>
            <p className="mt-2 text-xs text-blue-700">
              Keep this reference number for future communication and tracking.
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t p-5">
          <button
            onClick={onClose}
            className="rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [selectedApplication, setSelectedApplication] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/applications/")
      .then((res) => {
        if (!cancelled) setApplications(res.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((application) => {
      const matchesSearch = [
        application.id,
        application.instrument,
        application.type,
        application.instrumentSerial,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "All Statuses" ||
        (application.status || "Pending") === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const counts = {
    total: applications.length,
    pending: applications.filter((item) =>
      ["Pending", "Under Review", "Inspection Scheduled"].includes(item.status)
    ).length,
    approved: applications.filter((item) => item.status === "Approved").length,
    rejected: applications.filter((item) => item.status === "Rejected").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-5 py-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/applicant/dashboard"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-800"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                My Applications
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                View and track your verification application history.
              </p>
            </div>

            <Link
              to="/applicant/applications/new"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <ClipboardList size={17} />
              New Application
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-5 sm:p-8">
        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Applications",
              value: counts.total,
              color: "text-blue-900",
            },
            {
              label: "In Progress",
              value: counts.pending,
              color: "text-amber-600",
            },
            {
              label: "Approved",
              value: counts.approved,
              color: "text-green-700",
            },
            {
              label: "Rejected",
              value: counts.rejected,
              color: "text-red-600",
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border bg-white p-5">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`mt-2 text-3xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Applications table */}
        <section className="overflow-hidden rounded-xl border bg-white">
          <div className="flex flex-col justify-between gap-4 border-b p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-bold text-gray-900">Application History</h2>
              <p className="mt-1 text-xs text-gray-500">
                Showing {filteredApplications.length} of {applications.length} applications
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search reference or instrument"
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-700 sm:w-64"
                />
              </div>

              <div className="relative">
                <Filter
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-blue-700 sm:w-48"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {filteredApplications.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Reference ID</th>
                    <th className="px-6 py-4 font-semibold">Instrument</th>
                    <th className="px-6 py-4 font-semibold">Application Type</th>
                    <th className="px-6 py-4 font-semibold">Submitted</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredApplications.map((application) => (
                    <tr key={application.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold text-blue-900">
                        {application.id}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">
                          {application.instrument || "Not specified"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {application.instrumentSerial || "Serial not available"}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {application.type}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {formatSubmitted(application)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={application.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedApplication(application)}
                          className="inline-flex items-center gap-1 font-semibold text-blue-800 hover:underline"
                        >
                          <Eye size={15} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-16 text-center">
              <ClipboardList className="mx-auto text-gray-300" size={42} />
              <h3 className="mt-4 font-semibold text-gray-800">
                {applications.length === 0
                  ? "No applications submitted"
                  : "No matching applications"}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {applications.length === 0
                  ? "Submit a verification request to see it listed here."
                  : "Try changing your search or status filter."}
              </p>
              {applications.length === 0 && (
                <Link
                  to="/applicant/applications/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  New Application
                </Link>
              )}
            </div>
          )}
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <CalendarDays className="mt-0.5 shrink-0 text-blue-800" size={20} />
          <div>
            <p className="text-sm font-semibold text-blue-950">
              Application tracking information
            </p>
            <p className="mt-1 text-xs leading-5 text-blue-800">
              Your reference ID can be used when communicating with the verification
              office. Inspection dates are preferences until confirmed by an administrator.
            </p>
          </div>
        </div>
      </main>

      <ApplicationDetails
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
      />
    </div>
  );
}
