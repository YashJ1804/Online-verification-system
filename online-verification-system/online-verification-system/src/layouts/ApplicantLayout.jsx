import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Scale,
  ClipboardList,
  Clock3,
  FileCheck,
  UserRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "../components/NotificationBell";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/applicant/dashboard" },
  { label: "My Instruments", icon: Scale, path: "/applicant/instruments" },
  { label: "My Applications", icon: ClipboardList, path: "/applicant/applications" },
  { label: "Verification History", icon: Clock3, path: "/applicant/verification-history" },
  { label: "Certificates", icon: FileCheck, path: "/applicant/certificates" },
  { label: "My Profile", icon: UserRound, path: "/applicant/profile" },
];

export default function ApplicantLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const firstName = user?.name?.split(" ")[0] || "Applicant";

  const currentTitle =
    navItems.find((item) => location.pathname === item.path)?.label ||
    (location.pathname.includes("/instruments/new")
      ? "Register Instrument"
      : location.pathname.includes("/applications/new")
      ? "New Application"
      : "Applicant Portal");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-900 p-2 text-white">
              <Scale size={22} />
            </div>
            <div>
              <h1 className="font-bold text-blue-950">OVS Portal</h1>
              <p className="text-xs text-gray-500">Applicant Workspace</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-gray-500 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>
          <nav className="mt-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-blue-50 text-blue-900"
                      : "text-gray-600 hover:bg-gray-100 hover:text-blue-900"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                  {active && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-blue-800" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t p-5">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-64">
        <header className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border p-2 text-gray-700 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-xs text-gray-500">Applicant Portal</p>
              <p className="font-semibold text-gray-800">{currentTitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <NotificationBell />
            <div className="flex items-center gap-3 border-l pl-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-900">
                {firstName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">{user?.name}</p>
                <p className="text-xs text-gray-500">Applicant</p>
              </div>
            </div>
          </div>
        </header>

        <Outlet />
      </div>
    </div>
  );
}

