function maxValue(items) {
  return Math.max(1, ...items.map((i) => i.value));
}

export function BarChart({ title, items, color = "#0f5f73" }) {
  const max = maxValue(items);
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-base font-semibold text-slate-900">{title}</h3>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.label}>
            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-slate-700">{item.label}</span>
              <span className="shrink-0 font-semibold text-slate-900">
                {item.value}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${(item.value / max) * 100}%`,
                  background: color,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DonutChart({ title, items }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const size = 168;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const segments = items.map((item, index) => {
    const len = (item.value / total) * c;
    const offset = items
      .slice(0, index)
      .reduce((sum, prev) => sum + (prev.value / total) * c, 0);
    return { ...item, len, offset };
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-base font-semibold text-slate-900">{title}</h3>
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={stroke}
          />
          {segments.map((item) => (
            <circle
              key={item.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={item.color}
              strokeWidth={stroke}
              strokeDasharray={`${item.len} ${c - item.len}`}
              strokeDashoffset={-item.offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          ))}
          <text
            x="50%"
            y="48%"
            textAnchor="middle"
            className="fill-slate-900"
            fontSize="22"
            fontWeight="700"
          >
            {total}
          </text>
          <text
            x="50%"
            y="62%"
            textAnchor="middle"
            className="fill-slate-500"
            fontSize="11"
          >
            งานทั้งหมด
          </text>
        </svg>
        <ul className="w-full space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-slate-700">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: item.color }}
                />
                {item.label}
              </span>
              <span className="font-semibold">{item.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
