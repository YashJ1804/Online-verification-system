import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Search,
  Eye,
  X,
  CalendarDays,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ClipboardList,
  Save,
  Download,
} from "lucide-react";
import apiClient, { getApiErrorMessage } from "../../api/client";
import StatusTimeline from "../../components/StatusTimeline";

const TODAY_ISO = new Date().toISOString().split("T")[0];

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyle = (status) => {
  switch ((status || "").toLowerCase()) {
    case "approved":
      return "bg-green-100 text-green-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "inspection scheduled":
      return "bg-blue-100 text-blue-700";
    case "under review":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
};

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [inspectors, setInspectors] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const [newStatus, setNewStatus] = useState("");
  const [inspectionDate, setInspectionDate] = useState("");
  const [assignedInspectorId, setAssignedInspectorId] = useState("");
  const [adminRemarks, setAdminRemarks] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiClient.get("/applications/"),
      apiClient.get("/admin/inspectors/"),
    ])
      .then(([appsRes, insRes]) => {
        if (cancelled) return;
        setApplications(appsRes.data || []);
        setInspectors(insRes.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const exportCsv = async () => {
    try {
      const res = await apiClient.get("/admin/export/applications/", {
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "ovs-applications.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const query = search.toLowerCase();

      const reference = (
        app.reference ||
        app.referenceId ||
        ""
      ).toLowerCase();

      const applicant = (
        app.applicantEmail ||
        app.userEmail ||
        ""
      ).toLowerCase();

      const instrument = (
        app.instrumentName ||
        ""
      ).toLowerCase();

      const matchesSearch =
        reference.includes(query) ||
        applicant.includes(query) ||
        instrument.includes(query);

      const matchesStatus =
        filter === "All" || app.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, filter]);

  const counts = {
    total: applications.length,
    pending: applications.filter(
      (app) => app.status === "Pending"
    ).length,
    review: applications.filter(
      (app) => app.status === "Under Review"
    ).length,
    scheduled: applications.filter(
      (app) => app.status === "Inspection Scheduled"
    ).length,
    approved: applications.filter(
      (app) => app.status === "Approved"
    ).length,
    rejected: applications.filter(
      (app) => app.status === "Rejected"
    ).length,
  };

  const openDetails = (app) => {
    setSelected(app);
    setNewStatus(app.status || "Pending");
    setInspectionDate(app.inspectionDate || "");
    setAssignedInspectorId(app.assignedInspectorId ? String(app.assignedInspectorId) : "");
    setAdminRemarks(app.adminRemarks || "");
    setMessage("");
  };

  const saveChanges = async () => {
    if (!selected) return;

    if (newStatus === "Inspection Scheduled" && !inspectionDate) {
      setMessage("Please select an inspection date.");
      return;
    }

    const ref = selected.reference || selected.referenceId || selected.id;
    try {
      const res = await apiClient.patch(`/applications/${encodeURIComponent(ref)}/`, {
        status: newStatus,
        inspectionDate:
          newStatus === "Inspection Scheduled"
            ? inspectionDate
            : selected.inspectionDate || null,
        assignedInspectorId: assignedInspectorId ? Number(assignedInspectorId) : "",
        adminRemarks,
      });

      setApplications((prev) =>
        prev.map((app) =>
          (app.reference || app.id) === ref ? res.data : app
        )
      );
      setSelected(null);
      setMessage("");
    } catch (err) {
      setMessage(getApiErrorMessage(err, "Failed to update application."));
    }
  };

  return (
    <div className="w-full min-w-0">
        <div className="w-full">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-7">
            {[
              { label: "Total", value: counts.total, icon: ClipboardList },
              { label: "Pending", value: counts.pending, icon: Clock },
              { label: "Under Review", value: counts.review, icon: FileText },
              { label: "Scheduled", value: counts.scheduled, icon: CalendarDays },
              { label: "Approved", value: counts.approved, icon: CheckCircle2 },
              { label: "Rejected", value: counts.rejected, icon: X },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="bg-white border border-slate-200 rounded-xl p-4"
                >
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-slate-500">
                      {item.label}
                    </p>
                    <Icon size={17} className="text-slate-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mt-2">
                    {item.value}
                  </h3>
                </div>
              );
            })}
          </div>

          {/* Search and Filter */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm">
            <div className="p-5 md:p-6 border-b border-slate-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">
                    All Applications
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {filteredApplications.length} records found
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="Search records..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full sm:w-64 pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Inspection Scheduled">
                      Inspection Scheduled
                    </option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  <button
                    onClick={exportCsv}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download size={16} />
                    Export CSV
                  </button>
                </div>
              </div>
            </div>

            {/* Applications Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Reference Number</th>
                    <th className="px-6 py-4">Applicant</th>
                    <th className="px-6 py-4">Instrument</th>
                    <th className="px-6 py-4">Submitted On</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.length > 0 ? (
                    filteredApplications.map((app, index) => (
                      <tr
                        key={app.id || app.reference || index}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-blue-700 text-sm">
                            {app.reference || app.referenceId || "—"}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            {app.applicationType || app.type || "Verification"}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-700">
                          {app.applicantEmail || app.userEmail || "—"}
                        </td>

                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-slate-800">
                            {app.instrumentName || "—"}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {app.serialNumber || app.serial || "—"}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDate(app.submittedAt || app.createdAt)}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(
                              app.status
                            )}`}
                          >
                            {app.status || "Pending"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() => openDetails(app)}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                          >
                            <Eye size={16} />
                            Review
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="6"
                        className="text-center py-14 text-slate-500 text-sm"
                      >
                        No applications match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

      {/* Application Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between z-10">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Review Application
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  {selected.reference || selected.referenceId || "Application"}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 md:p-6 space-y-6">
              {/* Applicant and Instrument Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2">
                    APPLICANT
                  </p>
                  <p className="font-semibold text-slate-800 break-all">
                    {selected.applicantEmail || selected.userEmail || "—"}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2">
                    INSTRUMENT
                  </p>
                  <p className="font-semibold text-slate-800">
                    {selected.instrumentName || "—"}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Serial: {selected.serialNumber || selected.serial || "—"}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2">
                    APPLICATION TYPE
                  </p>
                  <p className="font-semibold text-slate-800">
                    {selected.applicationType || selected.type || "—"}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2">
                    SUBMITTED ON
                  </p>
                  <p className="font-semibold text-slate-800">
                    {formatDate(selected.submittedAt || selected.createdAt)}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2">
                    PREFERRED INSPECTION DATE
                  </p>
                  <p className="font-semibold text-slate-800">
                    {formatDate(selected.preferredDate)}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2">
                    INSPECTION ADDRESS
                  </p>
                  <p className="font-semibold text-slate-800">
                    {selected.inspectionAddress || "—"}
                  </p>
                </div>
              </div>

              {/* Applicant Remarks */}
              <div>
                <h4 className="font-semibold text-slate-800 mb-2">
                  Applicant Remarks
                </h4>
                <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-4">
                  {selected.remarks || "No additional remarks provided."}
                </p>
              </div>

              {/* Uploaded Documents */}
              <div>
                <h4 className="font-semibold text-slate-800 mb-3">
                  Submitted Documents
                </h4>

                {selected.documents?.length > 0 ? (
                  <div className="space-y-2">
                    {selected.documents.map((doc, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl"
                      >
                        <FileText className="text-blue-600" size={20} />
                        <span className="text-sm text-slate-700 break-all">
                          {typeof doc === "string"
                            ? doc
                            : doc.name || "Uploaded document"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4">
                    No documents attached.
                  </p>
                )}

                <p className="text-xs text-slate-400 mt-2">
                  Demo mode: uploaded file contents are not stored.
                </p>
              </div>

              {/* Admin Update Form */}
              <div className="border-t border-slate-200 pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck className="text-blue-600" size={20} />
                  <h4 className="font-bold text-slate-900">
                    Administrator Decision
                  </h4>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Application Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Inspection Scheduled">
                        Inspection Scheduled
                      </option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  {newStatus === "Inspection Scheduled" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Inspection Date
                        </label>
                        <input
                          type="date"
                          min={TODAY_ISO}
                          value={inspectionDate}
                          onChange={(e) => setInspectionDate(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Assign Field Inspector
                        </label>
                        <select
                          value={assignedInspectorId}
                          onChange={(e) => setAssignedInspectorId(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Unassigned</option>
                          {inspectors.map((ins) => (
                            <option key={ins.id} value={ins.id}>
                              {ins.name} ({ins.email})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {selected.inspectionReport && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                        Field Inspection Report ({selected.inspectionReport.passed ? "Passed" : "Failed"})
                      </p>
                      <p className="mt-2 text-sm text-slate-800">
                        Inspector: <span className="font-semibold">{selected.inspectionReport.inspectorName}</span> ·
                        Observed Error: <span className="font-semibold">{selected.inspectionReport.observedError}</span> ·
                        Limit: <span className="font-semibold">{selected.inspectionReport.toleranceLimit}</span>
                      </p>
                      {selected.inspectionReport.sealNumber && (
                        <p className="mt-1 text-xs text-slate-600">
                          Seal No: {selected.inspectionReport.sealNumber}
                        </p>
                      )}
                      {selected.inspectionReport.notes && (
                        <p className="mt-1 text-xs text-slate-600">
                          {selected.inspectionReport.notes}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <h4 className="font-semibold text-slate-800 mb-3">
                      Audit Trail
                    </h4>
                    <StatusTimeline history={selected.history} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Administrator Remarks
                    </label>
                    <textarea
                      rows="3"
                      value={adminRemarks}
                      onChange={(e) => setAdminRemarks(e.target.value)}
                      placeholder="Enter review comments or decision remarks..."
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>

                  {message && (
                    <p className="text-sm text-red-600">{message}</p>
                  )}

                  <div className="flex flex-col sm:flex-row justify-end gap-3">
                    <button
                      onClick={() => setSelected(null)}
                      className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={saveChanges}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
                    >
                      <Save size={17} />
                      Save Decision
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
