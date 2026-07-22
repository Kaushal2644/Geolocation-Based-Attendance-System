import { motion } from "framer-motion";
import { UserCircle2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Card } from "../components/Card";
void motion;

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-4"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-stretch">
        <Card title="Profile" subtitle="Account details" className="flex-1">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md">
              <UserCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-slate-500">Name</p>
                <p className="font-medium text-slate-900">{user?.name}</p>
              </div>
              <div>
                <p className="text-slate-500">Email</p>
                <p className="font-medium text-slate-900">{user?.email}</p>
              </div>
              <div>
                <p className="text-slate-500">Role</p>
                <p className="font-medium text-slate-900">{user?.role}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Appearance" subtitle="Light mode enabled" className="w-full md:w-96">
          <div className="space-y-2">
            <p className="text-sm text-slate-600">
              This dashboard is designed to stay in a clean light theme with glassmorphism.
            </p>
            <div className="rounded-2xl bg-white/40 p-4 ring-1 ring-slate-200">
              <p className="text-sm font-medium text-slate-900">UI style</p>
              <p className="mt-1 text-xs text-slate-600">Indigo → Purple gradients • Rounded corners • Soft shadows</p>
            </div>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

