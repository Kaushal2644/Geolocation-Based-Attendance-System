import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
void motion;
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Clock3, MapPin, XCircle } from "lucide-react";

import { api } from "../services/api";
import { Card } from "../components/Card";
import { ChartCard } from "../components/ChartCard";
import { Spinner } from "../components/Spinner";
import { useToast } from "../components/ToastProvider";
import { LiveLocationMap } from "../components/LiveLocationMap";
import {
  validateLocation as localValidateLocation,
} from "../services/geolocationService";

const PERIOD_OPTIONS = Array.from({ length: 8 }, (_, i) => i + 1);

export function StudentDashboardPage() {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("tab");

  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState(1);
  const [geofence, setGeofence] = useState(null);
  const [location, setLocation] = useState(null);
  const [locationValidation, setLocationValidation] = useState({
    inside: false,
    status: "OUTSIDE",
    distanceMeters: null,
  });
  const [fetchingLocation, setFetchingLocation] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadingMark, setLoadingMark] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState(null);
  const [sessionJoin, setSessionJoin] = useState(null);
  const [joiningSession, setJoiningSession] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());
  const [status, setStatus] = useState("checking");

  const refreshValidation = useCallback(async (nextLocation, nextGeofence = geofence) => {
    if (!nextLocation || !nextGeofence) {
      setLocationValidation({ inside: false, status: "OUTSIDE", distanceMeters: null });
      return;
    }

    const local = localValidateLocation({ location: nextLocation, geofence: nextGeofence });
    setLocationValidation({
      inside: local.inside,
      status: local.inside ? "INSIDE" : "OUTSIDE",
      distanceMeters: local.distanceMeters,
    });

    // Cross-check with backend for future IoT readiness.
    try {
      const { data } = await api.post("/attendance/validate-location", { location: nextLocation });
      setLocationValidation({
        inside: data.inside,
        status: data.status,
        distanceMeters: data.distanceMeters,
      });
    } catch {
      // Keep local fallback if backend validation fails.
    }
  }, [geofence]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [
        { data: subjectsData },
        { data: _todayData },
        { data: historyData },
        { data: statsData },
        { data: geofenceData },
        { data: sessionData },
      ] =
        await Promise.all([
          api.get("/subjects"),
          api.get("/attendance/today"),
          api.get("/attendance/me?limit=200"),
          api.get("/dashboard/student"),
          api.get("/geofence"),
          api.get("/session/active"),
        ]);
      setSubjects(subjectsData.items || []);
      if (!selectedSubjectId && subjectsData.items?.length) {
        setSelectedSubjectId(subjectsData.items[0]._id);
      }
      setHistory(historyData.items || []);
      setStats(statsData);
      setGeofence(geofenceData.geofence || null);
      setActiveSession(sessionData.session || null);
      setSessionJoin(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [selectedSubjectId]);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const sessionTimeLeft = useMemo(() => {
    if (!activeSession?.endTime) return 0;
    return Math.max(0, new Date(activeSession.endTime).getTime() - nowMs);
  }, [activeSession, nowMs]);

  const sessionCountdownLabel = useMemo(() => {
    if (!activeSession?.endTime) return "--:--";
    const totalSeconds = Math.floor(sessionTimeLeft / 1000);
    const min = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const sec = String(totalSeconds % 60).padStart(2, "0");
    return `${min}:${sec}`;
  }, [activeSession, sessionTimeLeft]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!tab) return;
    const id = tab === "attendance" ? "tab-attendance" : tab === "reports" ? "tab-reports" : null;
    if (!id) return;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [tab]);

  useEffect(() => {
    async function loadIoTLocation() {
      try {
        setFetchingLocation(true);
    
        const { data } = await api.get("/iot/latest-location/ESP001");
    
        if (
          data &&
          data.lat !== null &&
          data.lng !== null &&
          Number.isFinite(data.lat) &&
          Number.isFinite(data.lng)
        ) {
          const next = {
            lat: data.lat,
            lng: data.lng,
          };

          setLocation(next);

          await refreshValidation(next);
        } else {
          setLocation(null);
          setStatus("checking");
        }
        setStatus(locationValidation.inside ? "INSIDE" : "OUTSIDE");
    
        setFetchingLocation(false);
      } catch (err) {
        console.log("Waiting for IoT location...");
        setFetchingLocation(false);
      }
    }
  
    loadIoTLocation();
  
    const id = setInterval(loadIoTLocation, 5000);
  
    return () => clearInterval(id);
  }, [refreshValidation]);

  async function markAttendance() {
    if (!selectedSubjectId || !selectedPeriod) {
      toast.error("Select subject and period");
      return;
    }
    if (!locationValidation.inside || !location) {
      toast.error("You must be inside geofence to mark attendance");
      return;
    }

    setError("");
    setMessage("");
    setLoadingMark(true);
    try {
      await api.post("/attendance/mark", {
        source: "iot",
        deviceId: "ESP001",
        subjectId: selectedSubjectId,
        period: Number(selectedPeriod),
        location: { lat: location.lat, lng: location.lng },
      });
      setMessage("Attendance marked successfully.");
      toast.success("Attendance marked successfully.");
      await loadData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to mark attendance";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoadingMark(false);
    }
  }

  async function joinSession() {
    if (!activeSession || !location) {
      toast.error("No active session or location unavailable");
      return;
    }
    setJoiningSession(true);
    try {
      const { data } = await api.post("/session/join", {
        sessionId: activeSession._id,
        location: { lat: location.lat, lng: location.lng },
      });
      setSessionJoin(data.attendance);
      if (data.accepted) {
        toast.success("Session joined successfully");
      } else {
        toast.error("Late join: marked absent");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to join session");
    } finally {
      setJoiningSession(false);
    }
  }

  useEffect(() => {
    if (!activeSession || !sessionJoin || !location) return undefined;

    const id = setInterval(async () => {
      try {
        const latest = await getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
        setLocation(latest);
        const { data } = await api.post("/session/location-update", {
          location: { lat: latest.lat, lng: latest.lng },
        });
        setSessionJoin(data.attendance);
      } catch {
        // Keep UI stable if tracker ping fails momentarily.
      }
    }, 10000);

    return () => clearInterval(id);
  }, [activeSession, sessionJoin, location]);

  const totals = useMemo(() => {
    const marked = stats?.totals?.marked || 0;
    const presentDays = stats?.totals?.present || 0;
    const absentDays = Math.max(0, marked - presentDays);
    return { marked, presentDays, absentDays };
  }, [stats]);

  const todayBySubject = useMemo(() => {
    const todayDate = new Date().toISOString().slice(0, 10);
    return history.filter((x) => x.date === todayDate);
  }, [history]);

  const alreadyMarkedForSelection = useMemo(() => {
    const todayDate = new Date().toISOString().slice(0, 10);
    return history.some(
      (x) =>
        x.date === todayDate &&
        x.subjectId?._id === selectedSubjectId &&
        Number(x.period) === Number(selectedPeriod)
    );
  }, [history, selectedSubjectId, selectedPeriod]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-6"
    >
      <header className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/60">
        <h2 className="text-xl font-semibold text-slate-900">Student Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600">
          Live location preview with geofence validation. Attendance is enabled only when you are inside.
        </p>
      </header>

      {loading ? (
        <Spinner label="Loading dashboard..." />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card title="Total Attendance">
              <div className="flex items-center justify-between gap-4">
                <div className="text-3xl font-semibold text-slate-900">{totals.marked}</div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm">
                  <Clock3 className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">Marked days</p>
            </Card>

            <Card title="Present Days">
              <div className="flex items-center justify-between gap-4">
                <div className="text-3xl font-semibold text-slate-900">{totals.presentDays}</div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">Geofence passed</p>
            </Card>

            <Card title="Absent Days">
              <div className="flex items-center justify-between gap-4">
                <div className="text-3xl font-semibold text-slate-900">{totals.absentDays}</div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700 ring-1 ring-rose-200">
                  <XCircle className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">Computed from history</p>
            </Card>
          </section>

          <section className="rounded-2xl border border-white/30 bg-white/60 p-5 shadow-xl ring-1 ring-slate-200/60 backdrop-blur">
            <div className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
              <p className="text-sm font-semibold text-indigo-900">
                {activeSession ? "Active Session" : "No Active Session"}
              </p>
              {activeSession ? (
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-indigo-800">
                  <span>Subject: {activeSession.subjectId?.name || "Unknown"}</span>
                  <span>Ends in: {sessionCountdownLabel}</span>
                  <span>Status: {locationValidation.inside ? "Inside" : "Outside"}</span>
                  <button
                    onClick={joinSession}
                    disabled={joiningSession || !locationValidation.inside || !!sessionJoin}
                    className="rounded-full bg-indigo-600 px-3 py-1 font-semibold text-white disabled:opacity-60"
                  >
                    {sessionJoin
                      ? "Session Joined"
                      : joiningSession
                        ? "Joining..."
                        : "Join Session"}
                  </button>
                  {sessionJoin?.violations?.includes("early_exit") && (
                    <span className="font-semibold text-rose-700">Warning: Early exit detected</span>
                  )}
                </div>
              ) : (
                <p className="mt-1 text-xs text-slate-600">Waiting for admin to start a lecture session.</p>
              )}
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">Live geofence status</p>
                <div className="mt-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-indigo-600" />
                  <p className="text-lg font-semibold text-slate-900">
                    {fetchingLocation ? "Fetching location..." : "Location tracked"}
                  </p>
                  <span
                    className={[
                      "rounded-full px-2 py-1 text-xs font-semibold",
                      locationValidation.inside
                        ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
                        : "bg-rose-100 text-rose-700 ring-1 ring-rose-200",
                    ].join(" ")}
                  >
                    {locationValidation.inside ? "INSIDE ✅" : "OUTSIDE ❌"}
                  </span>
                  <span
                    className={[
                      "rounded-full px-2 py-1 text-xs font-semibold",
                      status === "inside"
                        ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
                        : status === "outside"
                          ? "bg-rose-100 text-rose-700 ring-1 ring-rose-200"
                          : "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
                    ].join(" ")}
                  >
                    {status === "inside"
                      ? "Inside Class ✅"
                      : status === "outside"
                        ? "Outside Class ❌"
                        : "Checking location..."}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Distance from center:{" "}
                  {locationValidation.distanceMeters == null
                    ? "-"
                    : `${locationValidation.distanceMeters}m`}
                </p>
              </div>

              <div className="flex w-full flex-col items-stretch gap-2 lg:w-auto">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    value={selectedSubjectId}
                    onChange={(e) => setSelectedSubjectId(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.className})
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                    className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm"
                  >
                    {PERIOD_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        Period {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                <motion.button
                  onClick={markAttendance}
                  disabled={
                    loadingMark ||
                    alreadyMarkedForSelection ||
                    !locationValidation.inside ||
                    fetchingLocation ||
                    !selectedSubjectId
                  }
                  className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  {alreadyMarkedForSelection
                    ? "Already Marked (Subject/Period)"
                    : loadingMark
                      ? "Marking..."
                      : "Mark Attendance"}
                </motion.button>
                <span className="text-xs text-slate-500">Attendance is enabled only when INSIDE.</span>
              </div>
              </div>
            </div>

            {!geofence ? (
              <div className="rounded-xl border border-dashed bg-slate-50 p-4 text-sm text-slate-600">
                Geofence is not configured yet. Please ask admin to set geofence.
              </div>
            ) : (
              <LiveLocationMap geofence={geofence} location={location} />
            )}

            {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
            {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
          </section>

          <div id="tab-reports" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartCard title="Subject-wise Attendance" subtitle="Present count by subject">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.subjectWise || []} isAnimationActive animationDuration={700}>
                  <defs>
                    <linearGradient id="studentSubjectBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity={1} />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="subject" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Bar dataKey="presentCount" fill="url(#studentSubjectBarGrad)" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Period-wise Stats" subtitle="Present count by lecture period">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.periodWise || []} isAnimationActive animationDuration={700}>
                  <defs>
                    <linearGradient id="studentPeriodBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity={1} />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="period" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Bar dataKey="presentCount" fill="url(#studentPeriodBarGrad)" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <Card title="Today's Subject-wise Attendance" subtitle="Marked lectures today">
            {todayBySubject.length === 0 ? (
              <div className="rounded-xl border border-dashed bg-slate-50 p-4 text-sm text-slate-600">
                No attendance marked yet for today.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b text-slate-600">
                      <th className="px-3 py-2">Subject</th>
                      <th className="px-3 py-2">Period</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayBySubject.map((x) => (
                      <tr key={x._id} className="border-b">
                        <td className="px-3 py-2">{x.subjectId?.name || "Unknown"}</td>
                        <td className="px-3 py-2">{x.period}</td>
                        <td className="px-3 py-2 capitalize">{x.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <motion.section
            id="tab-attendance"
            className="rounded-2xl border border-white/30 bg-white/60 p-5 shadow-xl ring-1 ring-slate-200/60 backdrop-blur"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-900">Attendance History</h3>
              <p className="text-xs text-slate-500">{history.length} records</p>
            </div>

            {history.length === 0 ? (
              <div className="rounded-xl border border-dashed bg-slate-50 p-6 text-center text-sm text-slate-600">
                No attendance data yet. Mark your attendance to see history.
              </div>
            ) : (
              <div className="max-h-[420px] overflow-auto rounded-xl">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="sticky top-0 z-10 bg-white/90 backdrop-blur">
                    <tr className="border-b text-slate-600">
                      <th className="px-3 py-3">Date</th>
                      <th className="px-3 py-3">Subject</th>
                      <th className="px-3 py-3">Period</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Source</th>
                      <th className="px-3 py-3">Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((row) => (
                      <tr
                        key={row._id}
                        className={["border-b transition-colors", "odd:bg-slate-50 even:bg-white", "hover:bg-indigo-50/70"].join(" ")}
                      >
                        <td className="px-3 py-3">{row.date}</td>
                        <td className="px-3 py-3">{row.subjectId?.name || "Unknown"}</td>
                        <td className="px-3 py-3">{row.period}</td>
                        <td className="px-3 py-3 capitalize">{row.status}</td>
                        <td className="px-3 py-3 uppercase">{row.source}</td>
                        <td className="px-3 py-3">
                          {row.location?.lat && row.location?.lng
                            ? `${row.location.lat.toFixed(5)}, ${row.location.lng.toFixed(5)}`
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.section>
        </>
      )}
    </motion.div>
  );
}

