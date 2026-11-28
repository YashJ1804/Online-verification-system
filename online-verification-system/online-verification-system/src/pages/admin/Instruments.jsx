
import { useEffect, useMemo, useState } from "react";
import {
  Scale,
  Search,
  Eye,
  X,
  ClipboardList,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Download,
} from "lucide-react";
import apiClient from "../../api/client";

const formatDate = (date) => {
  if (!date) return "Not provided";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyle = (status) => {
  switch ((status || "").toLowerCase()) {
    case "verified":
      return "bg-green-100 text-green-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "pending":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
};

export default function Instruments() {
  const [instruments, setInstruments] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/instruments/")
      .then((res) => {
        if (!cancelled) setInstruments(res.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const exportCsv = async () => {
    try {
      const res = await apiClient.get("/admin/export/instruments/", {
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "ovs-instruments.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const counts = {
    total: instruments.length,
    verified: instruments.filter(
      (item) => (item.status || "").toLowerCase() === "verified"
    ).length,
    pending: instruments.filter(
      (item) => (item.status || "").toLowerCase() === "pending"
    ).length,
  };

  const filteredInstruments = useMemo(() => {
    return instruments.filter((item) => {
      const query = search.toLowerCase();

      const searchableText = [
        item.id,
        item.name,
        item.category,
        item.make,
        item.model,
        item.serial,
        item.location,
        item.applicantEmail,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(query);

      const matchesStatus =
        filter === "All" || item.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [instruments, search, filter]);

  return (
    <div className="w-full min-w-0">
        <div className="w-full">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">Total Instruments</p>
                <ClipboardList className="text-blue-600" size={22} />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mt-3">
                {counts.total}
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                All registered instruments
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">Verified</p>
                <CheckCircle2 className="text-green-600" size={22} />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mt-3">
                {counts.verified}
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                Instruments marked as verified
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">Pending</p>
                <Clock className="text-amber-600" size={22} />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mt-3">
                {counts.pending}
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                Awaiting verification
              </p>
            </div>
          </div>

          {/* Instrument Table */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 md:p-6 border-b border-slate-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">
                    Registered Instruments
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {filteredInstruments.length} records found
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
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search instruments..."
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
                    <option value="Verified">Verified</option>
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

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Instrument</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Applicant</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredInstruments.length > 0 ? (
                    filteredInstruments.map((item, index) => (
                      <tr
                        key={item.id || item.serial || index}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800 text-sm">
                            {item.name || "Unnamed Instrument"}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {item.make} {item.model}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            S/N: {item.serial || "—"}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {item.category || "—"}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {item.applicantEmail || "—"}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {item.location || "—"}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(
                              item.status
                            )}`}
                          >
                            {item.status || "Pending"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() => setSelected(item)}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                          >
                            <Eye size={16} />
                            View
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
                        No instruments match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

      {/* Instrument Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Instrument Details
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  {selected.id || "Instrument Record"}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 md:p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                  <Scale size={25} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-lg">
                    {selected.name || "Unnamed Instrument"}
                  </h4>
                  <p className="text-sm text-slate-500">
                    {selected.make} {selected.model}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["Instrument ID", selected.id],
                  ["Category", selected.category],
                  ["Manufacturer", selected.make],
                  ["Model", selected.model],
                  ["Serial Number", selected.serial],
                  [
                    "Capacity",
                    selected.capacity
                      ? `${selected.capacity} ${selected.unit || ""}`
                      : "—",
                  ],
                  ["Installation Location", selected.location],
                  [
                    "Last Verification",
                    formatDate(selected.lastVerificationDate),
                  ],
                  ["Registered By", selected.applicantEmail],
                  ["Registration Date", formatDate(selected.createdAt)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="bg-slate-50 rounded-xl p-4"
                  >
                    <p className="text-xs text-slate-500 mb-2">
                      {label}
                    </p>
                    <p className="text-sm font-semibold text-slate-800 break-words">
                      {value || "—"}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={19} className="text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">
                    Current Verification Status
                  </span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(
                    selected.status
                  )}`}
                >
                  {selected.status || "Pending"}
                </span>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setSelected(null)}
                  className="px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
