
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ClipboardList,
  Scale,
  FileCheck,
  UserRound,
  Plus,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import apiClient from "../../api/client";

const TODAY_DISPLAY = new Date().toLocaleDateString("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function StatusBadge({ status }) {
  const styles = {
    Approved: "bg-green-50 text-green-700",
    Verified: "bg-green-50 text-green-700",
    "Under Review": "bg-blue-50 text-blue-700",
    "Inspection Scheduled": "bg-purple-50 text-purple-700",
    Pending: "bg-amber-50 text-amber-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-gray-900">{value}</h3>
          <p className="mt-2 text-xs text-gray-500">{description}</p>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const [applications, setApplications] = useState([]);
  const [instruments, setInstruments] = useState([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiClient.get("/applications/"),
      apiClient.get("/instruments/"),
    ])
      .then(([appsRes, insRes]) => {
        if (cancelled) return;
        setApplications(appsRes.data || []);
        setInstruments(insRes.data || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user]);

  const stats = useMemo(
    () => ({
      total: applications.length,
      pending: applications.filter((item) =>
        ["Under Review", "Pending", "Inspection Scheduled"].includes(item.status)
      ).length,
      approved: applications.filter((item) => item.status === "Approved").length,
      instruments: instruments.length,
    }),
    [applications, instruments]
  );

  const firstName = user?.name?.split(" ")[0] || "Applicant";

  return (
    <div className="bg-gray-50 text-gray-800">
          <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
            {/* Welcome section */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm text-gray-500">
                  {TODAY_DISPLAY}
                </p>
                <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                  Welcome back, {firstName}!
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Manage your instruments, verification requests and certificates.
                </p>
              </div>

              <Link
                to="/applicant/applications/new"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
              >
                <Plus size={18} />
                New Application
              </Link>
            </section>

            {/* Information banner */}
            <section className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:flex-row sm:items-center">
              <div className="rounded-lg bg-white p-2 text-blue-800">
                <AlertCircle size={21} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-950">
                  Keep your instrument verification up to date
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-800">
                  Submit renewal applications before your verification validity expires.
                </p>
              </div>
              <Link
                to="/applicant/instruments"
                className="whitespace-nowrap text-sm font-semibold text-blue-900 hover:underline"
              >
                View instruments <ArrowUpRight size={15} className="inline" />
              </Link>
            </section>

            {/* Stats */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Applications"
                value={stats.total}
                description="All submitted requests"
                icon={ClipboardList}
                color="bg-blue-50 text-blue-800"
              />
              <StatCard
                title="Pending Applications"
                value={stats.pending}
                description="Awaiting further action"
                icon={Clock3}
                color="bg-amber-50 text-amber-700"
              />
              <StatCard
                title="Approved Applications"
                value={stats.approved}
                description="Successfully verified"
                icon={CheckCircle2}
                color="bg-green-50 text-green-700"
              />
              <StatCard
                title="Registered Instruments"
                value={stats.instruments}
                description="Instruments in your account"
                icon={Scale}
                color="bg-purple-50 text-purple-700"
              />
            </section>

            {/* Recent applications */}
            <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <h3 className="font-bold text-gray-900">Recent Applications</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Track the progress of your latest verification requests.
                  </p>
                </div>
                <Link
                  to="/applicant/applications"
                  className="text-sm font-semibold text-blue-800 hover:underline"
                >
                  View all applications <ChevronRight size={16} className="inline" />
                </Link>
              </div>

              {applications.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Reference ID</th>
                        <th className="px-6 py-4 font-semibold">Instrument</th>
                        <th className="px-6 py-4 font-semibold">Submitted</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {applications.slice(0, 5).map((application) => (
                        <tr key={application.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-semibold text-blue-900">
                            {application.id}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-800">
                              {application.instrument}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {application.type}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {application.submitted ||
                              (application.submittedAt
                                ? new Date(application.submittedAt).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })
                                : "—")}
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={application.status} />
                          </td>
                          <td className="px-6 py-4">
                            <Link
                              to="/applicant/applications"
                              className="font-semibold text-blue-800 hover:underline"
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-10 text-center">
                  <ClipboardList className="mx-auto text-gray-400" size={32} />
                  <p className="mt-3 font-semibold text-gray-700">No applications yet</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Submit your first verification application to get started.
                  </p>
                </div>
              )}
            </section>

            {/* Bottom section */}
            <section className="grid gap-6 lg:grid-cols-2">
              {/* Instruments */}
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b px-5 py-5">
                  <div>
                    <h3 className="font-bold text-gray-900">My Instruments</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Your registered measuring instruments
                    </p>
                  </div>
                  <Link
                    to="/applicant/instruments"
                    className="text-sm font-semibold text-blue-800 hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <div className="divide-y divide-gray-100">
                  {instruments.slice(0, 3).map((instrument) => (
                    <div
                      key={instrument.id}
                      className="flex items-center justify-between gap-3 px-5 py-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-3 text-blue-800">
                          <Scale size={20} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-800">
                            {instrument.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {instrument.make} · {instrument.model}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {instrument.serial}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={instrument.status} />
                    </div>
                  ))}

                  {instruments.length === 0 && (
                    <p className="p-6 text-center text-sm text-gray-500">
                      No instruments registered yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Quick actions */}
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b px-5 py-5">
                  <h3 className="font-bold text-gray-900">Quick Actions</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Frequently used portal services
                  </p>
                </div>

                <div className="grid gap-3 p-5 sm:grid-cols-2">
                  <Link
                    to="/applicant/instruments/new"
                    className="group rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    <div className="flex items-center justify-between">
                      <Scale className="text-blue-800" size={23} />
                      <ArrowUpRight
                        size={17}
                        className="text-gray-400 group-hover:text-blue-800"
                      />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-gray-800">
                      Register Instrument
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Add a new weighing or measuring instrument.
                    </p>
                  </Link>

                  <Link
                    to="/applicant/applications/new"
                    className="group rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    <div className="flex items-center justify-between">
                      <ClipboardList className="text-blue-800" size={23} />
                      <ArrowUpRight
                        size={17}
                        className="text-gray-400 group-hover:text-blue-800"
                      />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-gray-800">
                      Apply for Verification
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Submit a new verification request.
                    </p>
                  </Link>

                  <Link
                    to="/applicant/certificates"
                    className="group rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    <div className="flex items-center justify-between">
                      <FileCheck className="text-blue-800" size={23} />
                      <ArrowUpRight
                        size={17}
                        className="text-gray-400 group-hover:text-blue-800"
                      />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-gray-800">
                      View Certificates
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Access your approved certificates.
                    </p>
                  </Link>

                  <Link
                    to="/applicant/profile"
                    className="group rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    <div className="flex items-center justify-between">
                      <UserRound className="text-blue-800" size={23} />
                      <ArrowUpRight
                        size={17}
                        className="text-gray-400 group-hover:text-blue-800"
                      />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-gray-800">
                      Update Profile
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Manage your account information.
                    </p>
                  </Link>
                </div>
              </div>
            </section>

            {/* Footer */}
            <footer className="flex flex-col justify-between gap-2 border-t border-gray-200 py-5 text-xs text-gray-500 sm:flex-row">
              <p>© 2026 Online Verification System. All rights reserved.</p>
              <p>Applicant Portal · Version 2.0</p>
            </footer>
          </div>
    </div>
  );
}
