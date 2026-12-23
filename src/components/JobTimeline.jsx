import { WORKFLOW_STEPS, STATUSES } from "../data/constants.js";
import { formatDate, formatTime } from "../lib/format.js";

export default function JobTimeline({ timeline = [], currentStatus }) {
  const reached = new Set((timeline || []).map((e) => e.status));
  if (currentStatus) reached.add(currentStatus);

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <ol className="space-y-2">
        {WORKFLOW_STEPS.map((step, i) => {
          const active = reached.has(step) || currentStatus === step;
          return (
            <li
              key={step}
              className={`rounded-xl border px-3 py-2 text-sm ${
                active
                  ? "border-[#1d4ed8] bg-[#e8f1ff] text-[#1e3a8a]"
                  : "border-slate-200 text-slate-400"
              }`}
            >
              {i + 1}. {STATUSES[step].label}
            </li>
          );
        })}
      </ol>
      <ol className="relative space-y-4 border-l border-slate-200 pl-5">
        {(timeline || []).map((item) => (
          <li key={item.id} className="relative">
            <span className="absolute -left-[25px] top-1.5 h-3 w-3 rounded-full bg-[#1d4ed8]" />
            <p className="text-xs text-slate-500">
              {formatDate(item.at)} · {formatTime(item.at)} น.
            </p>
            <p className="mt-1 font-semibold text-slate-900">
              {item.actor || "ระบบ"}
            </p>
            {item.technician ? (
              <p className="text-xs text-slate-500">ช่าง: {item.technician}</p>
            ) : null}
            <p className="text-sm text-slate-700">“{item.detail}”</p>
            <p className="mt-1 text-xs font-medium text-[#1d4ed8]">
              สถานะ: {STATUSES[item.status]?.label || item.status}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
