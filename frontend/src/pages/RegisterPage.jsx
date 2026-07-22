import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
void motion;
import { AuthCard } from "../components/AuthCard";
import { useAuth } from "../hooks/useAuth";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    deviceId: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function onChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register({
        ...form,
        deviceId: form.deviceId || undefined,
      });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden p-4">
      <motion.div
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 blur-3xl opacity-60"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-r from-indigo-100 via-purple-100 to-pink-100 blur-3xl opacity-70"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.08 }}
      />

      <div className="relative mx-auto flex min-h-screen max-w-md items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full"
        >
          <AuthCard title="Create your account" subtitle="Register as a student to start marking attendance.">
            <div className="mb-5 flex items-center justify-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg">
                <UserPlus className="h-6 w-6" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-slate-900">Student Registration</p>
                <p className="text-xs text-slate-600">IoT-ready geofence attendance</p>
              </div>
            </div>

            <form className="space-y-4" onSubmit={onSubmit}>
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white/70 p-3 shadow-sm backdrop-blur transition focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            name="name"
            placeholder="Full name"
            value={form.name}
            onChange={onChange}
            required
          />
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white/70 p-3 shadow-sm backdrop-blur transition focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={onChange}
            required
          />
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white/70 p-3 shadow-sm backdrop-blur transition focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={onChange}
            required
          />
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white/70 p-3 shadow-sm backdrop-blur transition focus:border-indigo-300 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            name="deviceId"
            placeholder="Device ID (optional for future IoT)"
            value={form.deviceId}
            onChange={onChange}
          />
          {error && <p className="text-sm font-medium text-rose-600">{error}</p>}
          <motion.button
            whileHover={{ scale: 1.02, filter: "brightness(1.03)" }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="w-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-3 text-sm font-semibold text-white shadow-lg transition disabled:opacity-70"
            disabled={loading}
          >
            {loading ? "Creating..." : "Register"}
          </motion.button>
            </form>
            <p className="mt-4 text-sm text-slate-600">
              Already registered?{" "}
              <Link className="font-semibold text-indigo-600 hover:text-indigo-700" to="/login">
                Login
              </Link>
            </p>
          </AuthCard>
        </motion.div>
      </div>
    </div>
  );
}

