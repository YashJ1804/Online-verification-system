
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import apiClient from "../../api/client";

export default function Applicants() {
  const [applicants, setApplicants] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get("/admin/applicants/")
      .then((res) => {
        if (!cancelled) setApplicants(res.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredApplicants = useMemo(() => {
    return applicants.filter((user) => {
      const query = search.toLowerCase();

      return (
        (user.name || "").toLowerCase().includes(query) ||
        (user.email || "").toLowerCase().includes(query) ||
        (user.phone || "").toLowerCase().includes(query)
      );
    });
  }, [applicants, search]);

  const getApplicantInstruments = (email) =>
    applicants.find((u) => u.email === email)?.instruments || [];

  const getApplicantApplications = (email) =>
    applicants.find((u) => u.email === email)?.applications || [];

  const totalInstruments = applicants.reduce(
    (sum, u) => sum + (u.instruments?.length || 0),
    0
  );
  const totalApplications = applicants.reduce(
    (sum, u) => sum + (u.applications?.length || 0),
    0
  );

  return (
    <div className="w-full min-w-0">
        <div className="w-full">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-sm text-slate-500">Total Applicants</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-3">
                {applicants.length}
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                Registered applicant accounts
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-sm text-slate-500">Registered Instruments</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-3">
                {totalInstruments}
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                Across all applicants
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-sm text-slate-500">Total Applications</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-3">
                {totalApplications}
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                Submitted verification requests
              </p>
            </div>
          </div>

          {/* Applicants Table */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 md:p-6 border-b border-slate-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">
                    Registered Applicants
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {filteredApplicants.length} applicants found
                  </p>
                </div>

                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search applicants..."
                    className="w-full sm:w-72 pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Applicant</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Instruments</th>
                    <th className="px-6 py-4">Applications</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplicants.length > 0 ? (
                    filteredApplicants.map((user, index) => {
                      const userInstruments =
                        getApplicantInstruments(user.email);

                      const userApplications =
                        getApplicantApplications(user.email);

                      return (
                        <tr
                          key={user.email || index}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                                {(user.name || user.email || "A")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-sm text-slate-800">
                                  {user.name || "Applicant"}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            {user.phone || "Not provided"}
                          </td>

                          <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                            {userInstruments.length}
                          </td>

                          <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                            {userApplications.length}
                          </td>

                          <td className="px-6 py-4">
                            <button
                              onClick={() => setSelected(user)}
                              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                            >
                              <Eye size={16} />
                              View Profile
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-14 text-slate-500 text-sm"
                      >
                        No applicants found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

      {/* Applicant Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Applicant Profile
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Account and verification summary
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
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
                  {(selected.name || selected.email || "A")
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-900">
                    {selected.name || "Applicant"}
                  </h4>
                  <p className="text-sm text-slate-500">
                    Registered Applicant
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    label: "Email Address",
                    value: selected.email,
                    icon: Mail,
                  },
                  {
                    label: "Phone Number",
                    value: selected.phone,
                    icon: Phone,
                  },
                  {
                    label: "Address",
                    value: selected.address,
                    icon: MapPin,
                  },
                  {
                    label: "Account Role",
                    value: selected.role,
                    icon: Users,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="bg-slate-50 rounded-xl p-4"
                    >
                      <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Icon size={16} />
                        <p className="text-xs">{item.label}</p>
                      </div>
                      <p className="text-sm font-semibold text-slate-800 break-words">
                        {item.value || "Not provided"}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Applicant Instruments */}
              <div>
                <h4 className="font-bold text-slate-900 mb-3">
                  Registered Instruments
                </h4>

                {getApplicantInstruments(selected.email).length > 0 ? (
                  <div className="space-y-2">
                    {getApplicantInstruments(selected.email).map((item) => (
                      <div
                        key={item.id || item.serial}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-slate-200 rounded-xl p-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {item.make} {item.model} · {item.serial}
                          </p>
                        </div>
                        <span className="text-xs text-slate-600 bg-slate-100 rounded-full px-3 py-1 w-fit">
                          {item.status || "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4">
                    No instruments registered.
                  </p>
                )}
              </div>

              {/* Applicant Applications */}
              <div>
                <h4 className="font-bold text-slate-900 mb-3">
                  Verification Applications
                </h4>

                {getApplicantApplications(selected.email).length > 0 ? (
                  <div className="space-y-2">
                    {getApplicantApplications(selected.email).map((app, index) => (
                      <div
                        key={app.id || app.reference || index}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-slate-200 rounded-xl p-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-blue-700">
                            {app.reference || app.referenceId || "Application"}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {app.instrumentName || "Instrument"} ·{" "}
                            {app.applicationType || app.type || "Verification"}
                          </p>
                        </div>
                        <span className="text-xs text-slate-600 bg-slate-100 rounded-full px-3 py-1 w-fit">
                          {app.status || "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4">
                    No applications submitted.
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setSelected(null)}
                  className="px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
