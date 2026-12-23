import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { STATUS_ORDER, STATUSES } from "../data/constants.js";
import { StatusBadge, UrgencyBadge } from "../components/Badges.jsx";
import { useApp } from "../context/AppStore.jsx";
import { formatDate } from "../lib/format.js";

export default function JobList() {
  const { visibleJobs, master } = useApp();
  const [qId, setQId] = useState("");
  const [qDevice, setQDevice] = useState("");
  const [qDept, setQDept] = useState("");
  const [qTech, setQTech] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => {
    return visibleJobs.filter((job) => {
      if (qId && !job.id.toLowerCase().includes(qId.trim().toLowerCase())) return false;
      if (
        qDevice &&
        ![job.deviceType, job.brand, job.model, job.serial]
          .join(" ")
          .toLowerCase()
          .includes(qDevice.trim().toLowerCase())
      )
        return false;
      if (qDept && !job.department.toLowerCase().includes(qDept.trim().toLowerCase()))
        return false;
      if (qTech && !(job.technician || "").toLowerCase().includes(qTech.trim().toLowerCase()))
        return false;
      if (category !== "all" && job.category !== category) return false;
      if (status !== "all" && job.status !== status) return false;
      const day = job.reportedAt.slice(0, 10);
      if (from && day < from) return false;
      if (to && day > to) return false;
      return true;
    });
  }, [visibleJobs, qId, qDevice, qDept, qTech, category, status, from, to]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">รายการแจ้งซ่อม</h1>
        <p className="text-sm text-slate-500">ค้นหาและกรองงานซ่อมทั้งหมดตามสิทธิ์ผู้ใช้</p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 lg:grid-cols-4">
        <input className={inp} placeholder="ค้นหาเลขที่งาน" value={qId} onChange={(e) => setQId(e.target.value)} />
        <input className={inp} placeholder="ค้นหาชื่ออุปกรณ์" value={qDevice} onChange={(e) => setQDevice(e.target.value)} />
        <input className={inp} placeholder="ค้นหาหน่วยงาน" value={qDept} onChange={(e) => setQDept(e.target.value)} />
        <input className={inp} placeholder="ค้นหาช่าง" value={qTech} onChange={(e) => setQTech(e.target.value)} />
        <select className={inp} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">ทุกหมวดงาน</option>
          {master.categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select className={inp} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">ทุกสถานะ</option>
          {STATUS_ORDER.map((k) => (
            <option key={k} value={k}>
              {STATUSES[k].label}
            </option>
          ))}
        </select>
        <input type="date" className={inp} value={from} onChange={(e) => setFrom(e.target.value)} />
        <input type="date" className={inp} value={to} onChange={(e) => setTo(e.target.value)} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {[
                  "เลขที่งาน",
                  "วันที่แจ้ง",
                  "หน่วยงาน",
                  "หมวดงาน",
                  "อุปกรณ์",
                  "อาการเสีย",
                  "ผู้แจ้ง",
                  "ช่างผู้รับผิดชอบ",
                  "สถานะ",
                  "ความเร่งด่วน",
                  "วันที่ปิดงาน",
                  "",
                ].map((h) => (
                  <th key={h} className="px-3 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job.id} className="border-t border-slate-100 align-top">
                  <td className="px-3 py-3 font-semibold">{job.id}</td>
                  <td className="px-3 py-3">{formatDate(job.reportedAt)}</td>
                  <td className="px-3 py-3">{job.department}</td>
                  <td className="px-3 py-3">{job.category}</td>
                  <td className="px-3 py-3">
                    {job.deviceType}
                    <div className="text-xs text-slate-500">
                      {[job.brand, job.model].filter(Boolean).join(" ")}
                    </div>
                  </td>
                  <td className="px-3 py-3">{(job.symptoms || []).slice(0, 2).join(", ")}</td>
                  <td className="px-3 py-3">{job.reporterName}</td>
                  <td className="px-3 py-3">{job.technician || "-"}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-3 py-3">
                    <UrgencyBadge value={job.analysis?.urgency} />
                  </td>
                  <td className="px-3 py-3">{formatDate(job.closedAt)}</td>
                  <td className="px-3 py-3">
                    <Link
                      to={`/jobs/${job.id}`}
                      className="rounded-lg bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      ดูรายละเอียด
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={12} className="px-3 py-10 text-center text-slate-500">
                    ไม่พบงานตามเงื่อนไข
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const inp = "rounded-xl border border-slate-200 px-3 py-2.5 text-sm";
