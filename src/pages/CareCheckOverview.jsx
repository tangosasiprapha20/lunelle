import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Check, CheckCircle2, CircleAlert, ClipboardCheck, MoreHorizontal, Sparkles, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import CareCheckTrendChart from "../components/CareCheckTrendChart.jsx";
import { useCareCheck } from "../context/CareCheckContext.js";
import { getInspectionTrend } from "../data/careCheck.js";
import { useAuth } from "../auth/AuthContext.js";

const periods = { "7": "7 วันล่าสุด", "30": "30 วันล่าสุด", "90": "90 วันล่าสุด" };

function ScoreBars({ areas, inspections }) {
  const grouped = areas.map((area) => {
    const records = inspections.filter((inspection) => inspection.areaId === area.id);
    return {
      name: area.name,
      score: records.length ? Math.round(records.reduce((sum, item) => sum + item.score, 0) / records.length) : null,
    };
  }).filter((item) => item.score !== null).sort((a, b) => b.score - a.score).slice(0, 5);
  if (grouped.length === 0) return <div className="empty-chart">ยังไม่มีผลตรวจสำหรับแสดงคะแนน</div>;
  return <div className="score-list">
    {grouped.map((item) => <div className="score-row" key={item.name}>
      <div className="score-meta"><span>{item.name}</span><strong>{item.score}%</strong></div>
      <div className="score-track"><span className={`score-fill ${item.score >= 90 ? "teal" : "amber"}`} style={{ width: `${item.score}%` }} /></div>
    </div>)}
  </div>;
}

export default function CareCheckOverview() {
  const { areas, inspections } = useCareCheck();
  const { user } = useAuth();
  const displayName = user?.fullName || user?.name || user?.username || "ผู้ใช้งาน";
  const firstName = displayName.split(/\s+/)[0] || "ผู้ใช้งาน";
  const [period, setPeriod] = useState("7");
  const days = Number(period);
  const start = new Date();
  start.setDate(start.getDate() - days + 1);
  start.setHours(0, 0, 0, 0);
  const inPeriod = inspections.filter((item) => new Date(item.createdAt) >= start);
  const latestByArea = useMemo(() => {
    const latest = new Map();
    inPeriod.forEach((inspection) => {
      const current = latest.get(inspection.areaId);
      if (!current || new Date(inspection.createdAt) > new Date(current.createdAt)) latest.set(inspection.areaId, inspection);
    });
    return [...latest.values()];
  }, [inPeriod]);
  const readyCount = latestByArea.filter((item) => item.score >= 90).length;
  const improveCount = latestByArea.filter((item) => item.score < 90).length;
  const average = latestByArea.length ? Math.round(latestByArea.reduce((sum, item) => sum + item.score, 0) / latestByArea.length) : null;
  const recent = [...inspections].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);
  const attention = [...latestByArea].filter((item) => item.score < 90).sort((a, b) => a.score - b.score).slice(0, 3);
  const trend = getInspectionTrend(inPeriod, days);

  const cards = [
    { label: "พื้นที่ทั้งหมด", value: areas.length, detail: `${new Set(areas.map((area) => area.building)).size} อาคาร`, icon: UsersRound, tone: "teal" },
    { label: "ตรวจสอบแล้ว", value: latestByArea.length, detail: `ในช่วง ${periods[period]}`, icon: ClipboardCheck, tone: "blue" },
    { label: "ผ่านเกณฑ์", value: readyCount, detail: "คะแนนตั้งแต่ 90% ขึ้นไป", icon: CheckCircle2, tone: "green" },
    { label: "ต้องติดตาม", value: improveCount, detail: "คะแนนล่าสุดต่ำกว่า 90%", icon: CircleAlert, tone: "amber" },
  ];

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow"><span className="live-dot" /> ภาพรวมการตรวจสอบ</div>
          <h1>สวัสดี, {firstName} <span className="wave">👋</span></h1>
          <p className="welcome-subtitle">ติดตามความสะอาดและความพร้อมของพื้นที่ทั้งหมดได้ที่นี่</p>
        </div>
        <label className="date-filter"><CalendarDays size={17} /><select value={period} onChange={(event) => setPeriod(event.target.value)} aria-label="เลือกช่วงวันที่">{Object.entries(periods).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>
      </div>
      <div className="sample-notice"><span className="notice-icon"><Sparkles size={16} /></span><span><strong>ข้อมูลสำหรับพัฒนา/สาธิต</strong> ข้อมูลในระบบนี้เป็นข้อมูลจำลอง ไม่ใช่ข้อมูลจริงจากโรงพยาบาล และไม่มีข้อมูลผู้ป่วย</span></div>

      <section className="metric-grid" aria-label="สรุปภาพรวม">
        {cards.map(({ label, value, detail, icon: Icon, tone }) => <article className="metric-card" key={label}>
          <div className="metric-card-top"><span className={`metric-icon ${tone}`}><Icon size={19} /></span></div>
          <div className="metric-value">{value}<span>พื้นที่</span></div><div className="metric-label">{label}</div><div className="metric-detail">{detail}</div>
        </article>)}
        <article className="readiness-card"><div className="readiness-top"><span className="readiness-title">คะแนนความพร้อมเฉลี่ย</span><span className="readiness-icon"><Sparkles size={16} /></span></div>
          <div className="readiness-value">{average ?? "—"}<span>{average === null ? "" : "%"}</span></div><div className="readiness-foot">{average === null ? "ยังไม่มีผลตรวจในช่วงนี้" : "คำนวณจากผลล่าสุดต่อพื้นที่"}</div><div className="readiness-progress"><span style={{ width: `${average ?? 0}%` }} /></div><div className="readiness-target"><span>เป้าหมาย 90%</span><span>{average === null ? "—" : average >= 90 ? "พร้อมใช้งาน" : "ควรติดตาม"}</span></div>
        </article>
      </section>

      <section className="analytics-grid">
        <article className="panel trend-panel"><div className="panel-heading"><div><h2>แนวโน้มคะแนนความพร้อม</h2><p>คะแนนเฉลี่ยต่อวันในช่วงเวลาที่เลือก</p></div><span className="icon-button"><MoreHorizontal size={19} /></span></div>
          <div className="chart-legend"><span className="legend-dot teal-dot" /> คะแนนความพร้อม <span className="legend-subtitle">· หน่วย: เปอร์เซ็นต์</span></div><CareCheckTrendChart data={trend} />
          <div className="chart-footer"><span><span className="footer-dot" /> จากผลตรวจที่บันทึก</span><span>{inPeriod.length} รายการ</span></div>
        </article>
        <article className="panel score-panel"><div className="panel-heading"><div><h2>คะแนนเฉลี่ยแต่ละพื้นที่</h2><p>เรียงตามคะแนนผลตรวจในช่วงที่เลือก</p></div><Link className="text-button" to="/reports">รายงาน <ArrowRight size={14} /></Link></div>
          <ScoreBars areas={areas} inspections={inPeriod} /><div className="score-footnote"><span className="mini-info">i</span> 90–100% พร้อมใช้งาน · 70–89% ควรปรับปรุง</div>
        </article>
      </section>

      <section className="lower-grid">
        <article className="panel inspections-panel"><div className="panel-heading"><div><h2>รายการตรวจสอบล่าสุด</h2><p>ประวัติการตรวจสอบล่าสุดในระบบ</p></div><Link className="text-button" to="/history">ดูประวัติทั้งหมด <ArrowRight size={14} /></Link></div>
          {recent.length === 0 ? <div className="empty-chart">ยังไม่มีรายการตรวจสอบ <Link to="/inspection">เริ่มตรวจสอบ</Link></div> : <div className="inspection-list">
            <div className="inspection-head"><span>พื้นที่ / อาคาร</span><span>ผู้ตรวจสอบ</span><span>คะแนน</span><span>สถานะ</span><span /></div>
            {recent.map((item) => <div className="inspection-row" key={item.id}>
              <div className="inspection-area"><strong>{item.areaName}</strong><span>{item.building} · ชั้น {item.floor}</span></div>
              <div className="inspection-inspector"><span className="inspector-avatar">{item.inspector.slice(0, 1)}</span>{item.inspector}</div>
              <div className="inspection-score">{item.score}<span>/100</span></div>
              <span className={`status-pill ${item.score >= 90 ? "green" : "amber"}`}><span />{item.status}</span>
              <span className="inspection-time">{new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit" }).format(new Date(item.createdAt))}<MoreHorizontal size={17} /></span>
            </div>)}
          </div>}
        </article>
        <article className="panel attention-panel"><div className="panel-heading"><div><h2>พื้นที่ที่ต้องติดตาม</h2><p>ผลตรวจล่าสุดต่ำกว่า 90%</p></div><span className="attention-count">{attention.length} รายการ</span></div>
          {attention.length === 0 ? <div className="empty-chart">ไม่มีพื้นที่ที่ต้องติดตาม</div> : <div className="attention-list">{attention.map((item) => <div className="attention-item" key={item.id}>
            <span className={`attention-status-icon ${item.safetyFailures?.length ? "red" : "amber"}`}><CircleAlert size={16} /></span><div className="attention-info"><strong>{item.areaName}</strong><span>{item.building} · ชั้น {item.floor}</span><small>{item.safetyFailures?.length ? "มีรายการความปลอดภัยไม่ผ่าน" : "ควรติดตามรายการที่ไม่ผ่าน"}</small></div><span className={`attention-score ${item.score < 70 ? "red" : "amber"}`}>{item.score}<small>%</small></span>
          </div>)}</div>}
          <Link className="attention-link" to="/history">ดูผลตรวจทั้งหมด <ArrowRight size={15} /></Link>
        </article>
      </section>
      <footer className="dashboard-footer"><span><Check size={14} /> ไม่มีข้อมูลผู้ป่วย · ไม่เชื่อมต่อ HIS หรือเวชระเบียน</span><span>CareCheck · Hospital Area Inspection System</span></footer>
    </>
  );
}
