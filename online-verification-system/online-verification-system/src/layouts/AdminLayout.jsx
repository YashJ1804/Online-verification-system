
import { useState } from "react";
import NotificationBell from "../components/NotificationBell";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Scale,
  Award,
  Users,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Application Management",
    path: "/admin/applications",
    icon: FileText,
  },
  {
    label: "Instrument Records",
    path: "/admin/instruments",
    icon: Scale,
  },
  {
    label: "Applicant Records",
    path: "/admin/applicants",
    icon: Users,
  },
  {
  label: "Certificates",
  path: "/admin/certificates",
  icon: Award,
},
];

export default function AdminLayout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Dashboard already has its own sidebar.
  // Keep it unchanged to avoid duplicate navigation.
  if (location.pathname === "/admin/dashboard") {
    return <Outlet />;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const currentPage =
    navItems.find((item) => item.path === location.pathname)?.label ||
    "Administration";

  return (
    <div className="min-h-screen bg-slate-50">
      {menuOpen && (
        <button
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          aria-label="Close navigation"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 text-white flex flex-col transition-transform duration-300 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="px-6 py-7 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Scale size={23} />
            </div>
            <div>
              <h1 className="text-xl font-bold">OVS</h1>
              <p className="text-xs text-slate-400">
                Verification Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => setMenuOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="text-xs uppercase tracking-widest text-slate-500 mb-4">
            Administration
          </p>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                    active
                      ? "bg-blue-600 text-white font-medium"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto px-5 py-6 border-t border-slate-800 space-y-2">

          <button
  onClick={() => {
    setMenuOpen(false);
    handleLogout();
  }}
  className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-300 hover:bg-slate-900 w-full"
>
  <LogOut size={19} />
  Sign Out
</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-64">
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-sm text-slate-500">
                Administration / {currentPage}
              </p>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 mt-1">
                {currentPage}
              </h2>
            </div>
          </div>

          <NotificationBell />
        </header>

        <div className="p-3 md:p-5">
  <Outlet />
</div>
      </main>
    </div>
  );
}
