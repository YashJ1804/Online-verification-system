
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  History,
  CalendarDays,
  AlertCircle,
} from "lucide-react";
import apiClient from "../../api/client";

const VerificationHistory = () => {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");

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

  const filteredApplications = applications.filter((app) =>
    [
      app.referenceNumber,
      app.reference,
      app.instrumentName,
      app.status,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      case "Inspection Scheduled":
        return "bg-blue-100 text-blue-700";
      case "Under Review":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <Link
            to="/applicant/dashboard"
            className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-700"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <History size={16} />
            Applicant Portal / Verification History
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Verification History
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track the status and progress of your verification applications.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Applications</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {applications.length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Approved</p>
            <h2 className="mt-2 text-2xl font-bold text-green-600">
              {applications.filter((app) => app.status === "Approved").length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Pending / In Progress</p>
            <h2 className="mt-2 text-2xl font-bold text-amber-600">
              {applications.filter(
                (app) =>
                  !["Approved", "Rejected"].includes(app.status)
              ).length}
            </h2>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Application Records
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                A complete record of your submitted applications.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search applications..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="p-12 text-center">
              <AlertCircle
                size={36}
                className="mx-auto text-slate-300"
              />
              <h3 className="mt-3 font-semibold text-slate-700">
                No records found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Your verification history will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Reference</th>
                    <th className="px-5 py-4">Instrument</th>
                    <th className="px-5 py-4">Submitted</th>
                    <th className="px-5 py-4">Inspection Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Remarks</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((app, index) => (
                    <tr key={app.id || app.reference || index}>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-blue-700">
                        {app.referenceNumber ||
                          app.reference ||
                          app.referenceId ||
                          "N/A"}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {app.instrumentName || "N/A"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {app.instrumentType || app.type || ""}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {app.submittedAt || app.createdAt
                            ? new Date(app.submittedAt || app.createdAt).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {app.inspectionDate || "Not scheduled"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                            app.status
                          )}`}
                        >
                          {app.status || "Submitted"}
                        </span>
                      </td>

                      <td className="max-w-xs px-5 py-4 text-slate-600">
                        {app.adminRemarks || "No remarks"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerificationHistory;
