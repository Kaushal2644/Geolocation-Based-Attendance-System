import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  ClipboardList,
  BarChart3,
  LayoutDashboard,
  MapPin,
  ShieldUser,
  User,
} from "lucide-react";

function getRoleHref(role) {
  return role === "admin" ? "/admin" : "/student";
}

export function Sidebar({ role, onClose, className = "" }) {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("tab");

  const activeKey =
    location.pathname === "/profile"
      ? "profile"
      : location.pathname === "/student/attendance-history"
        ? "attendance-history"
      : tab === "attendance"
        ? "attendance"
        : tab === "reports"
          ? "reports"
          : "dashboard";

  const baseHref = getRoleHref(role);
  const items = [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
      to: baseHref,
    },
    {
      key: "attendance",
      label: "Attendance",
      icon: <MapPin className="h-5 w-5" />,
      to: `${baseHref}?tab=attendance`,
    },
    {
      key: "reports",
      label: "Reports",
      icon: <BarChart3 className="h-5 w-5" />,
      to: `${baseHref}?tab=reports`,
    },
    {
      key: "profile",
      label: "Profile",
      icon: <User className="h-5 w-5" />,
      to: "/profile",
    },
  ];

  if (role === "student") {
    items.splice(2, 0, {
      key: "attendance-history",
      label: "Attendance History",
      icon: <ClipboardList className="h-5 w-5" />,
      to: "/student/attendance-history",
    });
  }

  return (
    <aside className={["h-full", className].join(" ")}>
      <div className="flex h-full flex-col rounded-2xl border border-white/30 bg-white/60 p-3 shadow-lg backdrop-blur">
        <div className="px-2 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm">
              <ShieldUser className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Attendance</p>
              <p className="text-xs text-slate-500">IoT-ready geofence</p>
            </div>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-1 px-1">
          {items.map((item) => {
            const isActive = item.key === activeKey;
            return (
              <Link
                key={item.key}
                to={item.to}
                onClick={onClose}
                className={[
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium",
                  "transition-colors",
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100",
                ].join(" ")}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-2 pb-2 text-xs text-slate-500">
          <p>Location validation is modular via `LocationService`.</p>
          <p className="mt-1">IoTService is ready for future device payloads.</p>
        </div>
      </div>
    </aside>
  );
}

