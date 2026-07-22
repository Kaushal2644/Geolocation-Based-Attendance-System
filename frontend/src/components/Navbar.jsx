import { Menu, LogOut, UserCircle2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export function Navbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 rounded-2xl border border-white/40 bg-white/60 p-3 shadow-lg backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            className="inline-flex items-center justify-center rounded-xl bg-slate-100 p-2 text-slate-800 hover:bg-slate-200 md:hidden"
            onClick={onOpenSidebar}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <p className="text-sm font-semibold text-slate-900">
              {user?.role === "admin" ? "Admin Console" : "Student Portal"}
            </p>
            <p className="text-xs text-slate-500">
              Geolocation attendance • IoT-ready architecture
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 text-sm font-medium text-slate-700 sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 ring-1 ring-slate-200 shadow-sm">
              <UserCircle2 className="h-5 w-5 text-indigo-600" />
            </div>
            <span className="truncate">{user?.name}</span>
          </div>

          <button
            onClick={logout}
            className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-110 hover:scale-[1.01] disabled:opacity-70"
          >
            <span className="inline-flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

