import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { STATUS_ORDER, STATUSES } from "../data/constants.js";
import { useApp } from "../context/AppStore.jsx";
import JobTimeline from "../components/JobTimeline.jsx";
import AnalysisPanel from "../components/AnalysisPanel.jsx";
import { StatusBadge } from "../components/Badges.jsx";
import { formatDateTime } from "../lib/format.js";

export default function TrackStatus() {
  const { visibleJobs } = useApp();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");

  const job = useMemo(() => {
    const q = submitted.trim().toUpperCase();
    if (!q) return null;
    return visibleJobs.find((item) => item.id.toUpperCase() === q) || null;
  }, [visibleJobs, submitted]);

  const onSearch = (event) => {
    event.preventDefault();
    setSubmitted(query.trim());
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#0f5f73]">ติดตามงานซ่อม</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
          ติดตามสถานะการซ่อม
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          กรอกหมายเลขงานซ่อม เช่น REP-2026-00001 เพื่อดูความคืบหน้า
        </p>
      </div>

      <form
        onSubmit={onSearch}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          placeholder="หมายเลขงานซ่อม"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f5f73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a3d4c]"
        >
          <Search className="h-4 w-4" />
          ค้นหา
        </button>
      </form>

      {submitted && !job && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          ไม่พบหมายเลขงานซ่อมนี้ กรุณาตรวจสอบอีกครั้ง
        </p>
      )}

      {job && (
        <article className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xl font-bold text-[#0a3d4c]">{job.id}</p>
              <p className="mt-1 text-sm text-slate-500">
                แจ้งเมื่อ {formatDateTime(job.reportedAt)}
              </p>
            </div>
            <StatusBadge status={job.status} />
          </div>

          <ol className="grid gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {STATUS_ORDER.filter((k) => k !== "cancelled").map((key) => {
              const reached = (job.timeline || []).some((e) => e.status === key) ||
                job.status === key;
              return (
                <li
                  key={key}
                  className={`rounded-xl border px-3 py-2 text-center text-xs font-medium ${
                    reached
                      ? "border-[#0f5f73] bg-[#e8f4f6] text-[#0a3d4c]"
                      : "border-slate-200 text-slate-400"
                  }`}
                >
                  {STATUSES[key].short}
                </li>
              );
            })}
          </ol>

          <Link to={`/jobs/${job.id}`} className="inline-block text-sm font-medium text-[#1d4ed8]">
            เปิดหน้ารายละเอียดงาน
          </Link>

          {job.analysis && <AnalysisPanel analysis={job.analysis} />}
          <JobTimeline timeline={job.timeline} currentStatus={job.status} />
        </article>
      )}
    </div>
  );
}
