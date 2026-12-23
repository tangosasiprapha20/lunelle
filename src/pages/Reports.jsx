import { useMemo, useState } from "react";
import { BarChart } from "../components/Charts.jsx";
import { useApp } from "../context/AppStore.jsx";
import { countBy, countSymptoms, jobCost } from "../data/cmms.js";
import { hoursBetween } from "../lib/format.js";
import { exportCsv, exportExcel, exportPdf } from "../lib/export.js";

export default function Reports() {
  const { jobs, users, master } = useApp();
  const [period, setPeriod] = useState("month");

  const filtered = useMemo(() => {
    const now = new Date();
    return jobs.filter((job) => {
      const d = new Date(job.reportedAt);
      if (period === "day") {
        return d.toDateString() === now.toDateString();
      }
      if (period === "month") {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      return d.getFullYear() === now.getFullYear();
    });
  }, [jobs, period]);

  const slaHours = master.slaHours || {};
  const closed = filtered.filter((j) => j.closedAt || j.completedAt);
  const durations = closed
    .map((j) => hoursBetween(j.reportedAt, j.closedAt || j.completedAt))
    .filter((n) => n != null);
  const avg = durations.length
    ? durations.reduce((a, b) => a + b, 0) / durations.length
    : 0;
  const longest = [...filtered].sort((a, b) => {
    const da = hoursBetween(a.reportedAt, a.closedAt || a.completedAt || new Date().toISOString()) || 0;
    const db = hoursBetween(b.reportedAt, b.closedAt || b.completedAt || new Date().toISOString()) || 0;
    return db - da;
  })[0];
  const slaOk = closed.filter((j) => {
    const h = hoursBetween(j.reportedAt, j.closedAt || j.completedAt);
    const limit = slaHours[j.analysis?.urgency] || 72;
    return h != null && h <= limit;
  }).length;

  const techCounts = users
    .filter((u) => u.role === "technician")
    .map((u) => ({
      label: u.name,
      value: jobs.filter((j) => j.technicianId === u.id || j.technician === u.name).length,
    }));

  const rows = filtered.map((j) => ({
    เลขที่งาน: j.id,
    วันที่แจ้ง: j.reportedAt,
    หน่วยงาน: j.department,
    หมวดงาน: j.category,
    อุปกรณ์: j.deviceType,
    สถานะ: j.status,
    ช่าง: j.technician,
    ค่าใช้จ่าย: jobCost(j),
  }));
  const headers = Object.keys(rows[0] || { เลขที่งาน: "" });

  const byDept = Object.entries(countBy(filtered, "department")).map(([label, value]) => ({ label, value }));
  const byDevice = Object.entries(countBy(filtered, "deviceType")).map(([label, value]) => ({ label, value }));
  const byCat = Object.entries(countBy(filtered, "category")).map(([label, value]) => ({ label, value }));
  const bySymptom = Object.entries(countSymptoms(filtered))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">รายงานสำหรับผู้บริหาร</h1>
          <p className="text-sm text-slate-500">สรุปงานซ่อมและส่งออกข้อมูล</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="rounded-xl border px-3 py-2 text-sm"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="day">รายวัน</option>
            <option value="month">รายเดือน</option>
            <option value="year">รายปี</option>
          </select>
          <button className={btn} onClick={() => exportCsv("repair-report.csv", headers, rows)}>
            Export CSV
          </button>
          <button className={btn} onClick={() => exportExcel("repair-report.csv", headers, rows)}>
            Export Excel
          </button>
          <button
            className={btn}
            onClick={() => exportPdf("รายงานงานแจ้งซ่อม", headers, rows)}
          >
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="จำนวนงานในช่วงนี้" value={filtered.length} />
        <Stat label="ระยะเวลาเฉลี่ย (ชม.)" value={avg.toFixed(1)} />
        <Stat label="งานเสร็จใน SLA" value={slaOk} />
        <Stat label="งานที่ใช้เวลานานที่สุด" value={longest?.id || "-"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChart title="งานแยกตามหน่วยงาน" items={byDept} />
        <BarChart title="งานแยกตามประเภทอุปกรณ์" items={byDevice} color="#1d4ed8" />
        <BarChart title="งานแยกตามหมวดงาน" items={byCat} color="#0f766e" />
        <BarChart title="สาเหตุการเสียที่พบบ่อย" items={bySymptom} color="#b45309" />
      </div>
      <BarChart title="ช่างแต่ละคนรับงานกี่รายการ" items={techCounts} color="#7c3aed" />
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <article className="rounded-2xl border bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </article>
  );
}

const btn = "rounded-xl border px-3 py-2 text-sm font-medium hover:bg-slate-50";
