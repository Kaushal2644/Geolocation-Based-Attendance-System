import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
void motion;
import { Pie, PieChart, Cell, Tooltip, ResponsiveContainer } from "recharts";

import { api } from "../services/api";
import { Card } from "../components/Card";
import { ChartCard } from "../components/ChartCard";
import { Spinner } from "../components/Spinner";
import { useToast } from "../components/ToastProvider";

const CHART_COLORS = ["#10b981", "#f43f5e"];

export function AttendanceHistoryPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/attendance/my?limit=500");
      setItems(data.items || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load attendance history");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const summary = useMemo(() => {
    const totalLectures = items.length;
    const presentCount = items.filter((item) => item.status === "present").length;
    const absentCount = totalLectures - presentCount;
    const percentage = totalLectures ? Number(((presentCount / totalLectures) * 100).toFixed(2)) : 0;
    return { totalLectures, presentCount, absentCount, percentage };
  }, [items]);

  const chartData = useMemo(
    () => [
      { name: "Present", value: summary.presentCount },
      { name: "Absent", value: summary.absentCount },
    ],
    [summary.absentCount, summary.presentCount]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-6"
    >
      <header className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/60">
        <h2 className="text-xl font-semibold text-slate-900">Attendance History</h2>
        <p className="mt-1 text-sm text-slate-600">
          Subject-wise and date-wise attendance records with summary insights.
        </p>
      </header>

      {loading ? (
        <Spinner label="Loading attendance history..." />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card title="Total Lectures">
              <p className="text-3xl font-semibold text-slate-900">{summary.totalLectures}</p>
            </Card>
            <Card title="Present Count">
              <p className="text-3xl font-semibold text-emerald-700">{summary.presentCount}</p>
            </Card>
            <Card title="Absent Count">
              <p className="text-3xl font-semibold text-rose-700">{summary.absentCount}</p>
            </Card>
            <Card title="Attendance %">
              <p className="text-3xl font-semibold text-indigo-700">{summary.percentage}%</p>
            </Card>
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card title="Attendance Records" subtitle={`${items.length} records`}>
                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed bg-slate-50 p-6 text-center text-sm text-slate-600">
                    No attendance data available yet.
                  </div>
                ) : (
                  <div className="max-h-[460px] overflow-auto rounded-xl">
                    <table className="w-full min-w-[620px] text-left text-sm">
                      <thead className="sticky top-0 z-10 bg-white/90 backdrop-blur">
                        <tr className="border-b text-slate-600">
                          <th className="px-3 py-3">Date</th>
                          <th className="px-3 py-3">Subject</th>
                          <th className="px-3 py-3">Period</th>
                          <th className="px-3 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((row, index) => (
                          <tr
                            key={`${row.date}-${row.subjectName}-${row.period}-${index}`}
                            className={[
                              "border-b transition-colors",
                              "odd:bg-slate-50 even:bg-white",
                              "hover:bg-indigo-50/70",
                            ].join(" ")}
                          >
                            <td className="px-3 py-3">{row.date}</td>
                            <td className="px-3 py-3">{row.subjectName}</td>
                            <td className="px-3 py-3">{row.period}</td>
                            <td className="px-3 py-3">
                              <span
                                className={[
                                  "rounded-full px-2 py-1 text-xs font-semibold capitalize",
                                  row.status === "present"
                                    ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
                                    : "bg-rose-100 text-rose-700 ring-1 ring-rose-200",
                                ].join(" ")}
                              >
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>

            <ChartCard title="Present vs Absent" subtitle="Attendance split">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={90} innerRadius={45}>
                    {chartData.map((entry, index) => (
                      <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}
    </motion.div>
  );
}
