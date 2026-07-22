import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
void motion;
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";

import { api } from "../services/api";
import { Card } from "../components/Card";
import { ChartCard } from "../components/ChartCard";
import { Spinner } from "../components/Spinner";
import { useToast } from "../components/ToastProvider";
import { GeofenceEditorMap } from "../components/GeofenceEditorMap";

const PIE_COLORS = ["#0ea5e9", "#f97316"];

export function AdminDashboardPage() {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("tab");

  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState(null);
  const [geofence, setGeofence] = useState(null);
  const [geofenceForm, setGeofenceForm] = useState({
    name: "Campus Zone",
    latitude: 20.5937,
    longitude: 78.9629,
    radius: 120,
  });
  const [savingGeofence, setSavingGeofence] = useState(false);
  const [subjectForm, setSubjectForm] = useState({
    name: "",
    subjectCode: "",
    facultyName: "",
    className: "",
  });
  const [editingSubjectId, setEditingSubjectId] = useState("");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("");
  const [selectedPeriodFilter, setSelectedPeriodFilter] = useState("");
  const [sessionSubjectId, setSessionSubjectId] = useState("");
  const [sessionPeriod, setSessionPeriod] = useState(1);
  const [sessionDurationMinutes, setSessionDurationMinutes] = useState(60);
  const [activeSession, setActiveSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [studentActionId, setStudentActionId] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [
        { data: studentsData },
        { data: subjectsData },
        { data: attendanceData },
        { data: statsData },
        { data: geofenceData },
        { data: sessionData },
      ] = await Promise.all([
        api.get("/users/students"),
        api.get("/subjects"),
        api.get(
          `/attendance/all?page=1&pageSize=200${
            selectedSubjectFilter ? `&subjectId=${selectedSubjectFilter}` : ""
          }${selectedPeriodFilter ? `&period=${selectedPeriodFilter}` : ""}`,
        ),
        api.get("/dashboard/admin?days=30"),
        api.get("/geofence"),
        api.get("/session/active"),
      ]);
      setStudents(studentsData.items || []);
      setSubjects(subjectsData.items || []);
      setAttendance(attendanceData.items || []);
      setStats(statsData);
      setGeofence(geofenceData.geofence || null);
      setActiveSession(sessionData.session || null);
      if (geofenceData.geofence) {
        setGeofenceForm({
          name: geofenceData.geofence.name || "Campus Zone",
          latitude: geofenceData.geofence.latitude,
          longitude: geofenceData.geofence.longitude,
          radius: geofenceData.geofence.radius,
        });
      }
      if (!sessionSubjectId && subjectsData.items?.length) {
        setSessionSubjectId(subjectsData.items[0]._id);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Failed to load admin dashboard";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [toast, selectedSubjectFilter, selectedPeriodFilter, sessionSubjectId]);

  async function startSession() {
    if (!sessionSubjectId) {
      toast.error("Select session subject");
      return;
    }
    setSessionLoading(true);
    try {
      const start = new Date();
      const end = new Date(
        start.getTime() + Number(sessionDurationMinutes) * 60 * 1000,
      );
      const { data } = await api.post("/session/start", {
        subjectId: sessionSubjectId,
        period: sessionPeriod,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      });
      setActiveSession(data.session);
      toast.success("Session started");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to start session");
    } finally {
      setSessionLoading(false);
    }
  }

  async function endSession() {
    setSessionLoading(true);
    try {
      const { data } = await api.post("/session/end", {
        sessionId: activeSession?._id,
      });
      setActiveSession(
        data.session ? { ...data.session, isActive: false } : null,
      );
      toast.success("Session ended");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to end session");
    } finally {
      setSessionLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!tab) return;
    const id =
      tab === "attendance"
        ? "tab-attendance"
        : tab === "reports"
          ? "tab-reports"
          : null;
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [tab]);

  const totals = useMemo(() => {
    const present =
      stats?.distribution?.find((d) => d.name === "Present")?.value || 0;
    const absent =
      stats?.distribution?.find((d) => d.name === "Absent")?.value || 0;
    return {
      presentDays: present,
      absentDays: absent,
      totalAttendance: present + absent,
    };
  }, [stats]);

  function onPickGeofence({ latitude, longitude }) {
    setGeofenceForm((prev) => ({ ...prev, latitude, longitude }));
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported in this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setGeofenceForm((prev) => ({ ...prev, latitude, longitude }));
      },
      (geoError) => {
        if (geoError.code === 1) {
          alert("Location permission denied.");
          return;
        }
        if (geoError.code === 2) {
          alert("Location unavailable. Please try again.");
          return;
        }
        alert("Unable to fetch current location.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }

  async function saveGeofence() {
    setSavingGeofence(true);
    try {
      const payload = {
        name: geofenceForm.name || "Campus Zone",
        latitude: Number(geofenceForm.latitude),
        longitude: Number(geofenceForm.longitude),
        radius: Number(geofenceForm.radius),
      };
      const { data } = await api.post("/geofence", payload);
      setGeofence(data.geofence);
      toast.success("Geofence saved successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save geofence");
    } finally {
      setSavingGeofence(false);
    }
  }

  async function saveSubject() {
    try {
      const name = subjectForm.name.trim();
      const subjectCode = subjectForm.subjectCode.trim();
      const facultyName = subjectForm.facultyName.trim();
      const className = subjectForm.className.trim();
      if (!name || !facultyName || !className) {
        toast.error("Fill all subject fields");
        return;
      }
      const payload = { name, subjectCode, facultyName, className };
      if (editingSubjectId) {
        await api.put(`/subjects/${editingSubjectId}`, payload);
        toast.success("Subject updated");
      } else {
        await api.post("/subjects", payload);
        toast.success("Subject added");
      }
      setSubjectForm({
        name: "",
        subjectCode: "",
        facultyName: "",
        className: "",
      });
      setEditingSubjectId("");
      await loadData();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          (editingSubjectId
            ? "Failed to update subject"
            : "Failed to add subject"),
      );
    }
  }

  function editSubject(subject) {
    setEditingSubjectId(subject._id);
    setSubjectForm({
      name: subject.name || "",
      subjectCode: subject.subjectCode || "",
      facultyName: subject.facultyName || "",
      className: subject.className || "",
    });
  }

  function buildReportQueryParams() {
    const params = new URLSearchParams();
    if (selectedSubjectFilter) params.set("subjectId", selectedSubjectFilter);
    return params.toString();
  }

  async function downloadReport(format) {
    setExporting(true);
    try {
      const query = buildReportQueryParams();
      const path = format === "excel" ? "/reports/excel" : "/reports/pdf";
      const url = query ? `${path}?${query}` : path;
      const { data } = await api.get(url, { responseType: "blob" });
      const blob = new Blob([data], {
        type:
          format === "excel"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : "application/pdf",
      });
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download =
        format === "excel" ? "attendance-report.xlsx" : "attendance-report.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
      toast.success(
        format === "excel"
          ? "Excel report downloaded"
          : "PDF report downloaded",
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to export report");
    } finally {
      setExporting(false);
    }
  }

  function isStudentActive(student) {
    return student.isActive !== false;
  }

  async function setStudentStatus(studentId, action) {
    setStudentActionId(studentId);
    try {
      await api.put(`/users/${studentId}/${action}`);
      toast.success(
        action === "activate" ? "Student activated" : "Student deactivated",
      );
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${action} student`);
    } finally {
      setStudentActionId("");
    }
  }

  async function deleteSubject(subjectId) {
    if (!window.confirm("Are you sure?")) return;
    try {
      await api.delete(`/subjects/${subjectId}`);
      if (editingSubjectId === subjectId) {
        setEditingSubjectId("");
        setSubjectForm({ name: "", facultyName: "", className: "" });
      }
      toast.success("Subject deleted");
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete subject");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-6"
    >
      <header className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/60">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Admin Dashboard
            </h2>
            <p className="text-sm text-slate-600">
              Monitor attendance trends and student performance.
            </p>
          </div>
          {error && <p className="text-sm text-rose-700">{error}</p>}
        </div>
      </header>

      {loading ? (
        <Spinner label="Loading admin dashboard..." />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              whileHover={{ y: -3 }}
            >
              <Card title="Total Attendance" className="dashboard-animate">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-3xl font-semibold text-slate-900">
                    {totals.totalAttendance}
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm">
                    <Clock3 className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">Present + absent</p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              whileHover={{ y: -3 }}
            >
              <Card
                title="Present Days"
                className="dashboard-animate [animation-delay:80ms]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="text-3xl font-semibold text-slate-900">
                    {totals.presentDays}
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">Geofence passed</p>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              whileHover={{ y: -3 }}
            >
              <Card
                title="Absent Days"
                className="dashboard-animate [animation-delay:160ms]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="text-3xl font-semibold text-slate-900">
                    {totals.absentDays}
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700 ring-1 ring-rose-200">
                    <XCircle className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Currently computed distribution
                </p>
              </Card>
            </motion.div>
          </section>

          <Card
            title="Lecture Session Control"
            subtitle="Start/end time-bound geofence session"
            className="border border-white/30 bg-white/60 backdrop-blur"
          >
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sessionSubjectId}
                onChange={(e) => setSessionSubjectId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm"
                disabled={!!activeSession?.isActive}
              >
                <option value="">Select Subject</option>
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={sessionPeriod}
                onChange={(e) => setSessionPeriod(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm"
                disabled={!!activeSession?.isActive}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((p) => (
                  <option key={p} value={p}>
                    Period {p}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={5}
                max={180}
                value={sessionDurationMinutes}
                onChange={(e) =>
                  setSessionDurationMinutes(Number(e.target.value))
                }
                className="w-28 rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm"
                disabled={!!activeSession?.isActive}
              />
              <button
                onClick={startSession}
                disabled={sessionLoading || !!activeSession?.isActive}
                className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                Start Session
              </button>
              <button
                onClick={endSession}
                disabled={sessionLoading || !activeSession?.isActive}
                className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                End Session
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {activeSession?.isActive
                ? `Active: ${activeSession.subjectId?.name || "Subject"} until ${new Date(
                    activeSession.endTime,
                  ).toLocaleTimeString()}`
                : "No active lecture session"}
            </p>
          </Card>

          <Card
            title="Geofence Configuration"
            subtitle="Click map to set center and adjust radius in meters"
            className="border border-white/30 bg-white/60 backdrop-blur"
          >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
              <GeofenceEditorMap
                latitude={Number(geofenceForm.latitude)}
                longitude={Number(geofenceForm.longitude)}
                radius={Number(geofenceForm.radius)}
                onPick={onPickGeofence}
              />

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Name
                  </label>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm"
                    value={geofenceForm.name}
                    onChange={(e) =>
                      setGeofenceForm((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Latitude
                  </label>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm"
                    type="number"
                    value={geofenceForm.latitude}
                    onChange={(e) =>
                      setGeofenceForm((p) => ({
                        ...p,
                        latitude: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Longitude
                  </label>
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm"
                    type="number"
                    value={geofenceForm.longitude}
                    onChange={(e) =>
                      setGeofenceForm((p) => ({
                        ...p,
                        longitude: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <button
                  onClick={getCurrentLocation}
                  type="button"
                  className="w-full rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-200"
                >
                  Use My Location 📍
                </button>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Radius: {Math.round(Number(geofenceForm.radius))}m
                  </label>
                  <input
                    type="range"
                    min="20"
                    max="1000"
                    step="5"
                    className="w-full accent-indigo-600"
                    value={geofenceForm.radius}
                    onChange={(e) =>
                      setGeofenceForm((p) => ({
                        ...p,
                        radius: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <button
                  onClick={saveGeofence}
                  disabled={savingGeofence}
                  className="w-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                >
                  {savingGeofence ? "Saving..." : "Save Geofence"}
                </button>
                {geofence && (
                  <p className="text-xs text-slate-500">
                    Active geofence: {geofence.name} (
                    {Math.round(geofence.radius)}m)
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card
            title="Subject Management"
            subtitle="Create and manage subjects for subject-wise attendance"
            className="border border-white/30 bg-white/60 backdrop-blur"
          >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
              <div className="overflow-auto rounded-xl border border-slate-100">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="bg-white/90">
                    <tr className="border-b text-slate-600">
                      <th className="px-3 py-2">Subject</th>
                      <th className="px-3 py-2">Code</th>
                      <th className="px-3 py-2">Faculty</th>
                      <th className="px-3 py-2">Class</th>
                      <th className="px-3 py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((s) => (
                      <tr key={s._id} className="border-b">
                        <td className="px-3 py-2">{s.name}</td>
                        <td className="px-3 py-2">{s.subjectCode}</td>
                        <td className="px-3 py-2">{s.facultyName}</td>
                        <td className="px-3 py-2">{s.className}</td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => editSubject(s)}
                            className="mr-2"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSubject(s._id)}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="space-y-2">
                <input
                  value={subjectForm.name}
                  onChange={(e) =>
                    setSubjectForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Subject name"
                  className="w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm"
                />
                <input
                  value={subjectForm.subjectCode}
                  onChange={(e) =>
                    setSubjectForm((p) => ({
                      ...p,
                      subjectCode: e.target.value,
                    }))
                  }
                  placeholder="Subject Code (e.g. CS701)"
                  className="w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm"
                />
                <input
                  value={subjectForm.facultyName}
                  onChange={(e) =>
                    setSubjectForm((p) => ({
                      ...p,
                      facultyName: e.target.value,
                    }))
                  }
                  placeholder="Faculty name"
                  className="w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm"
                />
                <input
                  value={subjectForm.className}
                  onChange={(e) =>
                    setSubjectForm((p) => ({ ...p, className: e.target.value }))
                  }
                  placeholder="Class name"
                  className="w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm"
                />
                <button
                  onClick={saveSubject}
                  className="w-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
                >
                  {editingSubjectId ? "Update Subject" : "Add Subject"}
                </button>
              </div>
            </div>
          </Card>

          <div
            id="tab-reports"
            className="grid grid-cols-1 gap-4 xl:grid-cols-2"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.02 }}
              whileHover={{ y: -2 }}
            >
              <ChartCard
                title="Daily Attendance Trend"
                subtitle="Present trend over last 30 days"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={stats?.trend || []}
                    isAnimationActive
                    animationDuration={700}
                  >
                    <defs>
                      <linearGradient
                        id="adminLineGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#4f46e5" stopOpacity={1} />
                        <stop
                          offset="100%"
                          stopColor="#a855f7"
                          stopOpacity={0.9}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" hide />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="present"
                      stroke="url(#adminLineGrad)"
                      strokeWidth={2.5}
                      dot={{ r: 2 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.06 }}
              whileHover={{ y: -2 }}
            >
              <ChartCard
                title="Present vs Absent"
                subtitle="Distribution snapshot"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats?.distribution || []}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={95}
                      label
                    >
                      {(stats?.distribution || []).map((item, i) => (
                        <Cell
                          key={item.name}
                          fill={PIE_COLORS[i % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              whileHover={{ y: -2 }}
            >
              <ChartCard
                title="Subject-wise Attendance"
                subtitle="Present count by subject"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats?.subjectWise || []}
                    isAnimationActive
                    animationDuration={700}
                  >
                    <defs>
                      <linearGradient
                        id="adminBarGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#16a34a" stopOpacity={1} />
                        <stop
                          offset="100%"
                          stopColor="#22c55e"
                          stopOpacity={0.65}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="subject" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Bar
                      dataKey="presentCount"
                      fill="url(#adminBarGrad)"
                      radius={[10, 10, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.12 }}
              whileHover={{ y: -2 }}
            >
              <ChartCard
                title="Period-wise Attendance"
                subtitle="Present and total count by period"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats?.periodWise || []}
                    isAnimationActive
                    animationDuration={700}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="period" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="present"
                      fill="#4f46e5"
                      radius={[10, 10, 0, 0]}
                    />
                    <Bar
                      dataKey="total"
                      fill="#c7d2fe"
                      radius={[10, 10, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </motion.div>
          </div>

          <div id="tab-attendance" className="space-y-4">
            <Card
              title="Attendance Filters"
              subtitle="Subject-wise and period-wise view"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={selectedSubjectFilter}
                  onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedPeriodFilter}
                  onChange={(e) => setSelectedPeriodFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm"
                >
                  <option value="">All Periods</option>
                  {Array.from({ length: 8 }, (_, i) => i + 1).map((p) => (
                    <option key={p} value={p}>
                      Period {p}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    setSelectedSubjectFilter("");
                    setSelectedPeriodFilter("");
                  }}
                  className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700"
                >
                  Clear filters
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadReport("excel")}
                  disabled={exporting}
                  className="rounded-full bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  Export Excel
                </button>
                <button
                  type="button"
                  onClick={() => downloadReport("pdf")}
                  disabled={exporting}
                  className="rounded-full bg-slate-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  Export PDF
                </button>
              </div>
            </Card>

            <Card
              title="Students"
              subtitle={`${students.length} total students`}
              className="dashboard-animate"
            >
              {students.length === 0 ? (
                <div className="rounded-xl border border-dashed bg-slate-50 p-6 text-center text-sm text-slate-600">
                  No students found.
                </div>
              ) : (
                <div className="max-h-[360px] overflow-auto rounded-xl">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="sticky top-0 z-10 bg-white/90 backdrop-blur">
                      <tr className="border-b text-slate-600">
                        <th className="px-3 py-3">Name</th>
                        <th className="px-3 py-3">Email</th>
                        <th className="px-3 py-3">Role</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Device ID</th>
                        <th className="px-3 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s) => {
                        const active = isStudentActive(s);
                        return (
                          <tr
                            key={s._id}
                            className={[
                              "border-b transition-colors odd:bg-slate-50 even:bg-white",
                              "hover:bg-indigo-50/70",
                            ].join(" ")}
                          >
                            <td className="px-3 py-3">{s.name}</td>
                            <td className="px-3 py-3">{s.email}</td>
                            <td className="px-3 py-3 capitalize">{s.role}</td>
                            <td className="px-3 py-3">
                              {active ? (
                                <span className="text-emerald-700">
                                  Active ✅
                                </span>
                              ) : (
                                <span className="text-rose-700">
                                  Inactive ❌
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-3">{s.deviceId || "-"}</td>
                            <td className="px-3 py-3">
                              {active ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setStudentStatus(s._id, "deactivate")
                                  }
                                  disabled={studentActionId === s._id}
                                  className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                                >
                                  Deactivate
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setStudentStatus(s._id, "activate")
                                  }
                                  disabled={studentActionId === s._id}
                                  className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                                >
                                  Activate
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card
              title="Attendance Records"
              subtitle={`${attendance.length} recent records`}
              className="dashboard-animate [animation-delay:80ms]"
            >
              {attendance.length === 0 ? (
                <div className="rounded-xl border border-dashed bg-slate-50 p-6 text-center text-sm text-slate-600">
                  No attendance records yet.
                </div>
              ) : (
                <div className="max-h-[420px] overflow-auto rounded-xl">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead className="sticky top-0 z-10 bg-white/90 backdrop-blur">
                      <tr className="border-b text-slate-600">
                        <th className="px-3 py-3">Date</th>
                        <th className="px-3 py-3">Student</th>
                        <th className="px-3 py-3">Subject</th>
                        <th className="px-3 py-3">Period</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Source</th>
                        <th className="px-3 py-3">Location</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.map((a) => (
                        <tr
                          key={a._id}
                          className={[
                            "border-b transition-colors odd:bg-slate-50 even:bg-white",
                            "hover:bg-indigo-50/70",
                          ].join(" ")}
                        >
                          <td className="px-3 py-3">{a.date}</td>
                          <td className="px-3 py-3">
                            {a.userId?.name || "Unknown"}
                          </td>
                          <td className="px-3 py-3">
                            {a.subjectId?.name || "Unknown"}
                          </td>
                          <td className="px-3 py-3">{a.period ?? "-"}</td>
                          <td className="px-3 py-3 capitalize">{a.status}</td>
                          <td className="px-3 py-3 uppercase">{a.source}</td>
                          <td className="px-3 py-3">
                            {a.location?.lat && a.location?.lng
                              ? `${a.location.lat.toFixed(5)}, ${a.location.lng.toFixed(5)}`
                              : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </motion.div>
  );
}
