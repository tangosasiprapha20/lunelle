import { STATUSES } from "../data/constants.js";
import { urgencyMeta } from "../data/analysis.js";

export function StatusBadge({ status }) {
  const st = STATUSES[status] || STATUSES.waiting_tech;
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${st.bg} ${st.text}`}>
      {st.label}
    </span>
  );
}

export function UrgencyBadge({ value }) {
  const urg = urgencyMeta(value);
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${urg.bg} ${urg.text}`}>
      {urg.label}
    </span>
  );
}

export function SectionCard({ title, index, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-slate-900">
        <span className="mr-2 text-[#1d4ed8]">{index}.</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div className="mt-0.5 text-sm text-slate-800">{children || "-"}</div>
    </div>
  );
}
