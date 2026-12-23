export default function CareCheckTrendChart({ data, emptyMessage = "ยังไม่มีข้อมูลในช่วงเวลาที่เลือก" }) {
  const entries = data.filter((item) => Number.isFinite(item.value));
  if (entries.length === 0) return <div className="empty-chart">{emptyMessage}</div>;

  const width = 620;
  const height = 190;
  const padding = { top: 16, right: 12, bottom: 26, left: 30 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const points = entries.map((item, index) => ({
    ...item,
    x: padding.left + (index * chartWidth) / Math.max(entries.length - 1, 1),
    y: padding.top + chartHeight - (item.value / 100) * chartHeight,
  }));
  const line = points.map((point, index) =>
    `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
  ).join(" ");
  const area = `${line} L ${points[points.length - 1].x} ${height - padding.bottom} L ${points[0].x} ${height - padding.bottom} Z`;

  return (
    <div className="trend-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="กราฟแนวโน้มคะแนนความพร้อมเฉลี่ย">
        <defs>
          <linearGradient id="careCheckTrendFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#167d78" stopOpacity=".18" />
            <stop offset="100%" stopColor="#167d78" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((lineIndex) => {
          const y = padding.top + (chartHeight / 3) * lineIndex;
          return (
            <g key={lineIndex}>
              <line x1={padding.left} x2={width - padding.right} y1={y} y2={y} className="chart-gridline" />
              <text x="0" y={y + 4} className="chart-axis-label">{100 - lineIndex * 30}</text>
            </g>
          );
        })}
        <path d={area} fill="url(#careCheckTrendFill)" />
        <path d={line} className="trend-line" />
        {points.map((point) => (
          <circle key={point.label} cx={point.x} cy={point.y} r="4" className="trend-dot" />
        ))}
        {points.map((point) => (
          <text key={`label-${point.label}`} x={point.x} y={height - 5} textAnchor="middle" className="chart-axis-label">
            {point.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
