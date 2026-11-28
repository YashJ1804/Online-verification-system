import { useEffect, useState } from "react";
import { ClipboardCheck, X, Save, CheckCircle2, AlertCircle } from "lucide-react";
import apiClient, { getApiErrorMessage } from "../../api/client";

export default function InspectorAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [observedError, setObservedError] = useState("");
  const [toleranceLimit, setToleranceLimit] = useState("");
  const [passed, setPassed] = useState(true);
  const [sealNumber, setSealNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAssignments = () => {
    apiClient
      .get("/inspector/assignments/")
      .then((res) => setAssignments(res.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  const openReportModal = (app) => {
    setSelected(app);
    setObservedError(app.inspectionReport?.observedError || "");
    setToleranceLimit(app.inspectionReport?.toleranceLimit || "");
    setPassed(app.inspectionReport ? app.inspectionReport.passed : true);
    setSealNumber(app.inspectionReport?.sealNumber || "");
    setNotes(app.inspectionReport?.notes || "");
    setPhoto(null);
    setError("");
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!observedError.trim() || !toleranceLimit.trim()) {
      setError("Observed error and tolerance limit are required.");
      return;
    }

    setSaving(true);
    setError("");
    const payload = new FormData();
    payload.append("observedError", observedError.trim());
    payload.append("toleranceLimit", toleranceLimit.trim());
    payload.append("passed", String(passed));
    payload.append("sealNumber", sealNumber.trim());
    payload.append("notes", notes.trim());
    if (photo) payload.append("photo", photo);

    try {
      await apiClient.post(
        `/inspector/assignments/${encodeURIComponent(selected.reference)}/report/`,
        payload
      );
      setSelected(null);
      loadAssignments();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to submit inspection report."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">Assigned Inspections</h2>
          <p className="mt-1 text-sm text-slate-500">
            {assignments.length} inspection(s) assigned to you
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Reference</th>
                <th className="px-6 py-4">Instrument</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Scheduled Date</th>
                <th className="px-6 py-4">Report Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.map((app) => (
                <tr key={app.reference} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-emerald-700">
                    {app.reference}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-800">{app.instrumentName}</p>
                    <p className="mt-1 text-xs text-slate-500">{app.instrumentSerial}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{app.inspectionAddress}</td>
                  <td className="px-6 py-4 text-slate-600">
                    {app.inspectionDate || "Not set"}
                  </td>
                  <td className="px-6 py-4">
                    {app.inspectionReport ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        <CheckCircle2 size={13} />
                        {app.inspectionReport.passed ? "Passed" : "Failed"}
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                        Pending Report
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => openReportModal(app)}
                      className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline"
                    >
                      <ClipboardCheck size={16} />
                      {app.inspectionReport ? "Update Report" : "Log Readings"}
                    </button>
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">
                    No inspections assigned yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Field Calibration Report
                </h3>
                <p className="mt-1 text-sm text-emerald-700">
                  {selected.reference} · {selected.instrumentName}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submitReport} className="space-y-4 p-5">
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Observed Error *
                  </label>
                  <input
                    value={observedError}
                    onChange={(e) => setObservedError(e.target.value)}
                    placeholder="e.g. +0.02 kg"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Tolerance Limit *
                  </label>
                  <input
                    value={toleranceLimit}
                    onChange={(e) => setToleranceLimit(e.target.value)}
                    placeholder="e.g. ±0.05 kg"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Inspection Result
                  </label>
                  <select
                    value={passed ? "true" : "false"}
                    onChange={(e) => setPassed(e.target.value === "true")}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="true">Passed (Within Tolerance)</option>
                    <option value="false">Failed (Out of Tolerance)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Verification Seal Number
                  </label>
                  <input
                    value={sealNumber}
                    onChange={(e) => setSealNumber(e.target.value)}
                    placeholder="e.g. SEAL-PB-2026-901"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Field Notes
                </label>
                <textarea
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Corner load test, zero-point calibration, site observations..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Site Photo (optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-600"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving ? "Submitting..." : "Submit Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

