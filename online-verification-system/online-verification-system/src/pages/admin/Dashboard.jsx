
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  FileText,
  Scale,
  Users,
  CheckCircle2,
  Clock,
  ClipboardList,
  TrendingUp,
  Search,
  LogOut,
  ShieldCheck,
  CalendarDays,
  Activity,
  Menu,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import apiClient from "../../api/client";
import NotificationBell from "../../components/NotificationBell";

const PIE_COLORS = ["#f59e0b", "#3b82f6", "#6366f1", "#10b981", "#ef4444"];
const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusClass = (status) => {
  const value = (status || "").toLowerCase();

  if (value === "approved") return "bg-green-100 text-green-700";
  if (value === "rejected") return "bg-red-100 text-red-700";
  if (value === "inspection scheduled")
    return "bg-blue-100 text-blue-700";
  if (value === "under review")
    return "bg-amber-100 text-amber-700";

  return "bg-gray-100 text-gray-700";
};

export default function Dashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [instruments, setInstruments] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState({
    monthly: [],
    byStatus: [],
    byCategory: [],
    avgTurnaroundHours: 0,
  });
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiClient.get("/applications/"),
      apiClient.get("/instruments/"),
      apiClient.get("/admin/applicants/"),
      apiClient.get("/admin/analytics/"),
    ])
      .then(([appsRes, insRes, usersRes, analyticsRes]) => {
        if (cancelled) return;
        setApplications(appsRes.data || []);
        setInstruments(insRes.data || []);
        setUsers(usersRes.data || []);
        if (analyticsRes.data) setAnalytics(analyticsRes.data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const stats = useMemo(() => {
    const countStatus = (status) =>
      applications.filter(
        (app) =>
          (app.status || "").toLowerCase() === status.toLowerCase()
      ).length;

    const applicantEmails = new Set(
      users
        .filter((user) => user.role === "applicant")
        .map((user) => user.email)
    );

    applications.forEach((app) => {
      if (app.applicantEmail) applicantEmails.add(app.applicantEmail);
      if (app.userEmail) applicantEmails.add(app.userEmail);
    });

    return [
      {
        label: "Total Applications",
        value: applications.length,
        icon: FileText,
        color: "bg-blue-50 text-blue-600",
        note: "All submitted applications",
      },
      {
        label: "Pending Review",
        value: applications.filter((app) =>
  ["pending", "under review"].includes(
    (app.status || "").toLowerCase()
  )
).length,
        icon: Clock,
        color: "bg-amber-50 text-amber-600",
        note: "Awaiting administrator action",
      },
      {
        label: "Inspection Scheduled",
        value: countStatus("Inspection Scheduled"),
        icon: CalendarDays,
        color: "bg-indigo-50 text-indigo-600",
        note: "Ready for inspection",
      },
      {
        label: "Approved",
        value: countStatus("Approved"),
        icon: CheckCircle2,
        color: "bg-green-50 text-green-600",
        note: "Successfully verified",
      },
    ];
  }, [applications, users]);

  const recentApplications = useMemo(() => {
    return [...applications]
      .sort(
        (a, b) =>
          new Date(b.submittedAt || b.createdAt || 0) -
          new Date(a.submittedAt || a.createdAt || 0)
      )
      .filter((app) => {
        const query = search.toLowerCase();

        return (
          (app.reference || app.referenceId ||app.id|| "")
            .toLowerCase()
            .includes(query) ||
          (app.instrumentName || app.instrument|| "")
            .toLowerCase()
            .includes(query) ||
          (app.applicantEmail || app.userEmail || "")
            .toLowerCase()
            .includes(query)
        );
      })
      .slice(0, 6);
  }, [applications, search]);

  const pendingCount = applications.filter((app) =>
    ["pending", "under review"].includes(
      (app.status || "").toLowerCase()
    )
  ).length;

  const scheduledCount = applications.filter(
    (app) =>
      (app.status || "").toLowerCase() === "inspection scheduled"
  ).length;

  const approvedCount = applications.filter(
    (app) => (app.status || "").toLowerCase() === "approved"
  ).length;

  const applicantCount = new Set([
    ...users
      .filter((user) => user.role === "applicant")
      .map((user) => user.email),
    ...applications.map(
      (app) => app.applicantEmail || app.userEmail
    ),
  ].filter(Boolean)).size;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside
  className={`flex w-64 bg-slate-950 text-white flex-col fixed inset-y-0 left-0 z-50 transition-transform duration-300 ${
    menuOpen ? "translate-x-0" : "-translate-x-full"
  } lg:translate-x-0`}
>
  <button
  onClick={() => setMenuOpen(false)}
  className="lg:hidden absolute top-5 right-4 text-slate-400 hover:text-white"
  aria-label="Close navigation"
>
  <X size={22} />
</button>
        <div className="px-6 py-7 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Scale size={23} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">OVS</h1>
              <p className="text-xs text-slate-400">
                Verification Portal
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 py-6">
          <p className="text-xs uppercase tracking-widest text-slate-500 mb-4">
            Administration
          </p>

          <div className="space-y-2">
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 text-white font-medium">
              <LayoutDashboard size={19} />
              Dashboard
            </div>

             <Link
  to="/admin/applications"
  className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-900 hover:text-white"
>
  <FileText size={19} />
  Application Management
</Link>

              <Link
  to="/admin/instruments"
  className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-900 hover:text-white"
>
  <Scale size={19} />
  Instrument Records
</Link>

              <Link
  to="/admin/applicants"
  className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-900 hover:text-white"
>
  <Users size={19} />
  Applicant Records
</Link>
<Link
  to="/admin/certificates"
  className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-900 hover:text-white"
>
  <ShieldCheck size={19} />
  Certificate Management
</Link>
          </div>
        </div>

        <div className="mt-auto px-5 py-6 border-t border-slate-800 space-y-2">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-red-300 hover:bg-slate-900"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 min-w-0">
        {/* Header */}
        <button
  onClick={() => setMenuOpen(true)}
  className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
  aria-label="Open navigation"
>
  <Menu size={21} />
</button>
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">
              Administration / Overview
            </p>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 mt-1">
              Admin Dashboard
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />

            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                A
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  Administrator
                </p>
                <p className="text-xs text-slate-500">
                  System Admin
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8 max-w-7xl mx-auto">
          {/* Welcome */}
          <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-2xl p-6 md:p-8 text-white mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div>
                <div className="flex items-center gap-2 text-blue-100 text-sm mb-3">
                  <ShieldCheck size={17} />
                  <span>Administrator Control Panel</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold">
                  Welcome to OVS Administration
                </h3>
                <p className="text-blue-100 mt-2 max-w-xl text-sm md:text-base">
                  Monitor verification applications, registered
                  instruments, and applicant activity from one place.
                </p>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-xl p-4 min-w-44">
                <p className="text-blue-100 text-sm">
                  Total registered instruments
                </p>
                <p className="text-3xl font-bold mt-1">
                  {instruments.length}
                </p>
                <p className="text-xs text-blue-100 mt-1">
                  Across all applicants
                </p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-slate-500">
                        {stat.label}
                      </p>
                      <h3 className="text-3xl font-bold text-slate-900 mt-3">
                        {stat.value}
                      </h3>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.color}`}>
                      <Icon size={22} />
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-4">
                    {stat.note}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
            {/* Recent Applications */}
            <section className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 md:p-6 border-b border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">
                      Recent Applications
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Latest verification requests submitted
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
                      placeholder="Search applications..."
                      className="w-full sm:w-56 pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[650px]">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Reference</th>
                      <th className="px-5 py-4 font-semibold">Instrument</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {recentApplications.length > 0 ? (
                      recentApplications.map((app, index) => (
                        <tr
                          key={app.id || app.reference || index}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-5 py-4">
                            <p className="text-sm font-semibold text-blue-700">
                              {app.reference || app.referenceId ||app.id|| "—"}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              {app.applicantEmail || app.userEmail || "Applicant"}
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-sm font-medium text-slate-800">
                              {app.instrumentName ||app.instrument|| "Instrument"}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              {app.applicationType || app.type || "Verification"}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-sm text-slate-600">
                            {formatDate(app.submittedAt || app.createdAt)}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusClass(
                                app.status
                              )}`}
                            >
                              {app.status || "Pending"}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          className="text-center py-12 text-slate-500 text-sm"
                        >
                          No applications found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="px-5 py-4 border-t border-slate-100 text-sm text-slate-500">
                Showing up to 6 recent applications
              </div>
            </section>

            {/* Application Overview (Recharts) */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                    <Activity size={21} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Status Breakdown
                    </h3>
                    <p className="text-xs text-slate-500">
                      Live distribution across stages
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-400">Avg Turnaround</p>
                  <p className="text-sm font-bold text-indigo-700">
                    {analytics.avgTurnaroundHours}h
                  </p>
                </div>
              </div>

              <div className="h-60 w-full">
                {analytics.byStatus?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.byStatus}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={3}
                      >
                        {analytics.byStatus.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="py-16 text-center text-sm text-slate-400">
                    No application data yet.
                  </p>
                )}
              </div>

              <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2 text-slate-700">
                  <TrendingUp size={18} />
                  <span className="text-sm font-semibold">System Summary</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {pendingCount} pending · {scheduledCount} scheduled · {approvedCount} approved ({applications.length} total)
                </p>
              </div>
            </section>
          </div>

          {/* Analytics Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6">
              <h3 className="font-bold text-slate-900">Monthly Application Volume</h3>
              <p className="text-xs text-slate-500 mt-1">
                Submitted vs Approved vs Rejected by month
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthly}>
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="total" name="Total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="approved" name="Approved" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="rejected" name="Rejected" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6">
              <h3 className="font-bold text-slate-900">Instruments by Category</h3>
              <p className="text-xs text-slate-500 mt-1">
                Registered weighing &amp; measuring devices
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.byCategory}>
                    <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Instruments" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Quick Summary */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Registered Instruments
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {instruments.length}
                </h3>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Scale size={23} />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Registered Applicants
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {applicantCount}
                </h3>
              </div>
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <Users size={23} />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Records
                </p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2">
                  {applications.length + instruments.length}
                </h3>
              </div>
              <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                <ClipboardList size={23} />
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-8 flex flex-col sm:flex-row justify-between gap-2 text-xs text-slate-400">
            <p>Online Verification System (OVS)</p>
            <p>Administrator Dashboard · Demo Environment</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
