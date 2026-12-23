import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Ban,
  CheckCircle2,
  ClipboardList,
  Cog,
  Inbox,
  PackageSearch,
  PlusCircle,
} from "lucide-react";
import { BarChart, DonutChart } from "../components/Charts.jsx";
import { STATUS_ORDER, STATUSES } from "../data/constants.js";
import { countBy, countSymptoms } from "../data/cmms.js";
import { useApp } from "../context/AppStore.jsx";
import { can } from "../data/roles.js";

const cardMeta = [
  { key: "all", label: "งานแจ้งซ่อมทั้งหมด", icon: ClipboardList },
  { key: "waiting_tech", label: STATUSES.waiting_tech.label, icon: Inbox },
  { key: "accepted", label: STATUSES.accepted.label, icon: PlusCircle },
  { key: "in_progress", label: STATUSES.in_progress.label, icon: Cog },
  { key: "waiting_parts", label: STATUSES.waiting_parts.label, icon: PackageSearch },
  { key: "done", label: STATUSES.done.label, icon: CheckCircle2 },
  { key: "cancelled", label: STATUSES.cancelled.label, icon: Ban },
];

function toItems(map, labels, color) {
  const keys = labels || Object.keys(map);
  return keys
    .map((label) => ({ label, value: map[label] || 0, color }))
    .sort((a, b) => b.value - a.value);
}

export default function Dashboard() {
  const { visibleJobs, user, master } = useApp();
  const jobs = visibleJobs;

  const counts = useMemo(() => {
    const byStatus = countBy(jobs, "status");
    return {
      all: jobs.length,
      ...Object.fromEntries(STATUS_ORDER.map((k) => [k, byStatus[k] || 0])),
    };
  }, [jobs]);

  const byCategory = useMemo(
    () => toItems(countBy(jobs, "category"), master.categories, "#0f5f73"),
    [jobs, master.categories]
  );
  const byDevice = useMemo(
    () => toItems(countBy(jobs, "deviceType"), master.deviceTypes, "#1d4ed8"),
    [jobs, master.deviceTypes]
  );
  const byDept = useMemo(
    () => toItems(countBy(jobs, "department")).slice(0, 8),
    [jobs]
  );
  const bySymptom = useMemo(() => {
    const map = countSymptoms(jobs);
    return Object.entries(map)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [jobs]);
  const byStatus = useMemo(
    () =>
      STATUS_ORDER.map((key) => ({
        label: STATUSES[key].short,
        value: counts[key] || 0,
        color: STATUSES[key].color,
      })),
    [counts]
  );

  const recent = jobs.slice(0, 6);
  const canCreate = can(user, "createJob");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#0f5f73]">ภาพรวมงานซ่อมบำรุง</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
            Dashboard งานแจ้งซ่อม
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            สรุปสถานะงานซ่อมอุปกรณ์ภายในโรงพยาบาล
          </p>
        </div>
        {canCreate && (
          <Link
            to="/report"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f5f73] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0a3d4c]"
          >
            <PlusCircle className="h-4 w-4" />
            แจ้งซ่อมใหม่
          </Link>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {cardMeta.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.key}
              className={`rounded-2xl border border-slate-200 p-4 shadow-sm ${
                card.key === "all" ? "bg-[#0f5f73] text-white" : "bg-white"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <Icon className="h-5 w-5 opacity-80" />
              </div>
              <p
                className={`text-3xl font-bold ${
                  card.key === "all" ? "text-white" : "text-slate-900"
                }`}
              >
                {counts[card.key] ?? 0}
              </p>
              <p
                className={`mt-1 text-xs font-medium leading-snug ${
                  card.key === "all" ? "text-white/85" : "text-slate-500"
                }`}
              >
                {card.label}
              </p>
            </article>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChart title="จำนวนงานแจ้งซ่อมแยกตามหมวดงาน" items={byCategory} />
        <BarChart
          title="จำนวนงานแยกตามประเภทอุปกรณ์"
          items={byDevice}
          color="#1d4ed8"
        />
        <DonutChart title="จำนวนงานตามสถานะ" items={byStatus} />
        <BarChart
          title="หน่วยงานที่แจ้งซ่อมมากที่สุด"
          items={byDept}
          color="#0e7490"
        />
      </div>
      <BarChart
        title="สาเหตุของอุปกรณ์เสียที่พบบ่อย"
        items={bySymptom}
        color="#b45309"
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">งานล่าสุด</h3>
          <Link to="/jobs" className="text-sm font-medium text-[#0f5f73]">
            ดูทั้งหมด
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-3 font-medium">หมายเลขงาน</th>
                <th className="py-2 pr-3 font-medium">หน่วยงาน</th>
                <th className="py-2 pr-3 font-medium">อุปกรณ์</th>
                <th className="py-2 pr-3 font-medium">หมวดงาน</th>
                <th className="py-2 font-medium">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((job) => {
                const st = STATUSES[job.status] || STATUSES.waiting_tech;
                return (
                  <tr key={job.id} className="border-b border-slate-100">
                    <td className="py-3 pr-3 font-semibold text-slate-800">
                      <Link to={`/jobs/${job.id}`}>{job.id}</Link>
                    </td>
                    <td className="py-3 pr-3">{job.department}</td>
                    <td className="py-3 pr-3">{job.deviceType}</td>
                    <td className="py-3 pr-3">{job.category}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${st.bg} ${st.text}`}
                      >
                        {st.short}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
