import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

export function AppLayout() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef2ff] via-[#fdf4ff] to-white">
      <div className="mx-auto flex w-full max-w-[1400px]">
        <div className="hidden w-72 p-3 md:block">
          <Sidebar role={user?.role} />
        </div>

        <div className="flex-1 px-3 pb-8 md:px-6">
          <Navbar onOpenSidebar={() => setMobileOpen(true)} />
          <main className="mt-4">
            <Outlet />
          </main>
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-slate-900/10"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <div className="relative h-full w-80 bg-white p-3">
              <Sidebar role={user?.role} onClose={() => setMobileOpen(false)} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

