const { Attendance } = require("../models/Attendance");
const { User } = require("../models/User");
const { parseUtcDateString, toUtcDateString } = require("../utils/date");

function daysBackStrings(days, now = new Date()) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    out.push(toUtcDateString(d));
  }
  return out;
}

async function studentStats({ userId, year = new Date().getUTCFullYear() }) {
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;

  const records = await Attendance.find({
    userId,
    date: { $gte: start, $lte: end },
  })
    .select("date status")
    .lean();

  const present = records.filter((r) => r.status === "present").length;
  const totalMarked = records.length;

  const monthlyPresent = Array.from({ length: 12 }, () => 0);
  for (const r of records) {
    const dt = parseUtcDateString(r.date);
    const m = dt.getUTCMonth();
    if (r.status === "present") monthlyPresent[m] += 1;
  }

  return {
    year,
    totals: { present, absent: 0, marked: totalMarked },
    monthly: monthlyPresent.map((count, idx) => ({ month: idx + 1, presentCount: count })),
    subjectWise: await Attendance.aggregate([
      { $match: { userId, date: { $gte: start, $lte: end }, status: "present" } },
      { $group: { _id: "$subjectId", presentCount: { $sum: 1 } } },
      {
        $lookup: {
          from: "subjects",
          localField: "_id",
          foreignField: "_id",
          as: "subject",
        },
      },
      { $unwind: { path: "$subject", preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, subject: { $ifNull: ["$subject.name", "Unknown"] }, presentCount: 1 } },
      { $sort: { presentCount: -1 } },
    ]),
    periodWise: await Attendance.aggregate([
      { $match: { userId, date: { $gte: start, $lte: end }, status: "present" } },
      { $group: { _id: "$period", presentCount: { $sum: 1 } } },
      { $project: { _id: 0, period: "$_id", presentCount: 1 } },
      { $sort: { period: 1 } },
    ]),
    distribution: [
      { name: "Present", value: present },
      { name: "Absent", value: 0 },
    ],
  };
}

async function adminOverallStats({ days = 30, now = new Date() }) {
  const dates = daysBackStrings(days, now);

  const trendAgg = await Attendance.aggregate([
    { $match: { date: { $gte: dates[0], $lte: dates[dates.length - 1] } } },
    {
      $group: {
        _id: "$date",
        present: {
          $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] },
        },
      },
    },
  ]);

  const presentByDate = new Map(trendAgg.map((x) => [x._id, x.present]));
  const trend = dates.map((d) => ({ date: d, present: presentByDate.get(d) || 0 }));

  const overallAgg = await Attendance.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);
  const overallMap = new Map(overallAgg.map((x) => [x._id, x.count]));

  const studentWiseAgg = await Attendance.aggregate([
    { $match: { status: "present" } },
    { $group: { _id: "$userId", presentCount: { $sum: 1 } } },
    { $sort: { presentCount: -1 } },
    { $limit: 20 },
  ]);
  const userIds = studentWiseAgg.map((x) => x._id);
  const users = await User.find({ _id: { $in: userIds } }).select("name email").lean();
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));
  const studentWise = studentWiseAgg.map((x) => ({
    userId: x._id.toString(),
    name: userMap.get(x._id.toString())?.name || "Unknown",
    presentCount: x.presentCount,
  }));

  const subjectWise = await Attendance.aggregate([
    { $match: { status: "present" } },
    { $group: { _id: "$subjectId", presentCount: { $sum: 1 } } },
    {
      $lookup: {
        from: "subjects",
        localField: "_id",
        foreignField: "_id",
        as: "subject",
      },
    },
    { $unwind: { path: "$subject", preserveNullAndEmptyArrays: true } },
    { $project: { _id: 0, subject: { $ifNull: ["$subject.name", "Unknown"] }, presentCount: 1 } },
    { $sort: { presentCount: -1 } },
  ]);

  const periodWise = await Attendance.aggregate([
    { $group: { _id: "$period", total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } } } },
    { $project: { _id: 0, period: "$_id", total: 1, present: 1 } },
    { $sort: { period: 1 } },
  ]);

  return {
    trend,
    distribution: [
      { name: "Present", value: overallMap.get("present") || 0 },
      { name: "Absent", value: overallMap.get("absent") || 0 },
    ],
    studentWise,
    subjectWise,
    periodWise,
  };
}

module.exports = { studentStats, adminOverallStats };
