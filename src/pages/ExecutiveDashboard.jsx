import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Printer, TrendingUp } from "lucide-react";
import CareCheckTrendChart from "../components/CareCheckTrendChart.jsx";
import { careCheckApi } from "../auth/careCheckApi.js";

function dateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function ExecutiveDashboard() {
  const today = new Date();
  const monthAgo = new Date(today);
  monthAgo.setDate(monthAgo.getDate() - 29);
  const [from, setFrom] = useState(dateInput(monthAgo));
  const [to, setTo] = useState(dateInput(today));
  const [response, setResponse] = useState(null);
  const [requestState, setRequestState] = useState({ from: "", to: "", error: "" });

  useEffect(() => {
    let active = true;
    careCheckApi.reports.summary({ from, to }).then((result) => {
      if (active) {
        setResponse(result);
        setRequestState({ from, to, error: "" });
      }
    }).catch((error) => {
      if (active) setRequestState({ from, to, error: error.message });
    });
    return () => { active = false; };
  }, [from, to]);

  const current = requestState.from === from && requestState.to === to;
  const loading = !current;
  const error = current ? requestState.error : "";
  const summary = current && !error ? response : null;
  const ready = summary?.latestAreaStatusCounts?.ready ?? 0;
  const needsImprove = (summary?.latestAreaStatusCounts?.should_improve ?? 0) + (summary?.latestAreaStatusCounts?.must_improve ?? 0);
  const trend = useMemo(() => (summary?.trend ?? []).map((item) => ({
    label: new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short" }).format(new Date(`${item.date}T00:00:00`)),
    value: item.averageScore,
  })), [summary]);

  return (
    <div className="carecheck-page executive-dashboard">
      <div className="carecheck-page-heading"><div><div className="eyebrow"><span className="live-dot" /> EXECUTIVE OVERVIEW</div><h1>ภาพรวมความพร้อม</h1><p>รายงานสรุปผลการตรวจสอบพื้นที่สำหรับผู้บริหาร</p></div><button className="button-primary print-button" onClick={() => window.print()}><Printer size={16} /> พิมพ์สรุป</button></div>
      <div className="report-toolbar executive-toolbar"><span>ช่วงเวลารายงาน</span><label><CalendarDays size={14} /> ตั้งแต่<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label><label>ถึง<input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label></div>
      {error && <p className="form-error page-error" role="alert">{error}</p>}
      <div className="report-metrics executive-metrics">
        <article className="report-metric-card"><span>คะแนนความพร้อมเฉลี่ย</span><strong>{loading ? "…" : summary?.averageScore == null ? "—" : `${summary.averageScore}%`}</strong><small>{summary?.inspectionCount ?? 0} รายการตรวจสอบ</small></article>
        <article className="report-metric-card positive"><span>พื้นที่พร้อมใช้งาน</span><strong>{loading ? "…" : ready}</strong><small>คะแนนล่าสุดตั้งแต่ 90% ขึ้นไป</small></article>
        <article className="report-metric-card needs-improvement"><span>พื้นที่ต้องปรับปรุง</span><strong>{loading ? "…" : needsImprove}</strong><small>คะแนนล่าสุดต่ำกว่า 90%</small></article>
        <article className="report-metric-card"><span>พื้นที่ที่มีผลตรวจ</span><strong>{loading ? "…" : summary ? ready + needsImprove : "—"}</strong><small>ผลล่าสุดต่อพื้นที่</small></article>
      </div>
      <section className="panel report-trend-panel"><div className="panel-heading"><div><h2>แนวโน้มคะแนนการตรวจสอบ</h2><p>คะแนนเฉลี่ยรายวันตามช่วงเวลาที่เลือก</p></div><span className="report-legend"><i /> คะแนนความพร้อม</span></div>{loading ? <div className="empty-chart">กำลังโหลดรายงานจาก Backend...</div> : <CareCheckTrendChart data={trend} emptyMessage="ไม่มีผลตรวจในช่วงวันที่เลือก" />}</section>
      <section className="management-card executive-area-card"><div className="panel-heading"><div><h2>คะแนนเฉลี่ยแต่ละพื้นที่</h2><p>รายละเอียดคะแนนและแนวโน้มผลตรวจในช่วงเวลาที่เลือก</p></div><TrendingUp size={18} className="report-heading-icon" /></div>
        {loading ? <div className="empty-state">กำลังโหลดข้อมูลพื้นที่...</div> : !summary?.areas.length ? <div className="empty-state">ไม่มีพื้นที่หรือผลตรวจในช่วงเวลาที่เลือก</div> : <div className="report-area-list">{summary.areas.map((area) => <div className="report-area-row" key={area.id}>
          <div><strong>{area.name}</strong><span>{area.building} · ชั้น {area.floor}</span></div>
          <div className="report-score-track"><span className={(area.averageScore ?? 0) >= 90 ? "good" : (area.averageScore ?? 0) >= 70 ? "warning" : "danger"} style={{ width: `${area.averageScore ?? 0}%` }} /></div>
          <strong className={`report-score-value ${(area.averageScore ?? 0) >= 90 ? "good-text" : (area.averageScore ?? 0) >= 70 ? "warning-text" : "danger-text"}`}>{area.averageScore == null ? "—" : `${area.averageScore}%`}</strong>
          <small>{area.inspectionCount} ครั้ง</small>
        </div>)}</div>}
      </section>
      <p className="report-disclaimer">ข้อมูลนี้มาจาก CareCheck Backend · ไม่มีข้อมูลผู้ป่วยและไม่เชื่อมต่อ HIS</p>
    </div>
  );
}
