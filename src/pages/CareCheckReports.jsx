import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, CalendarDays, Download, Printer, TrendingUp } from "lucide-react";
import CareCheckTrendChart from "../components/CareCheckTrendChart.jsx";
import { careCheckApi } from "../auth/careCheckApi.js";

function dateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function csvCell(value) {
  const text = String(value ?? "");
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
}

export default function CareCheckReports() {
  const today = new Date();
  const monthAgo = new Date(today);
  monthAgo.setDate(monthAgo.getDate() - 29);
  const [fromDate, setFromDate] = useState(dateValue(monthAgo));
  const [toDate, setToDate] = useState(dateValue(today));
  const [summary, setSummary] = useState(null);
  const [requestState, setRequestState] = useState({ from: "", to: "", error: "" });

  useEffect(() => {
    let active = true;
    careCheckApi.reports.summary({ from: fromDate, to: toDate }).then((result) => {
      if (active) {
        setSummary(result);
        setRequestState({ from: fromDate, to: toDate, error: "" });
      }
    }).catch((error) => {
      if (active) setRequestState({ from: fromDate, to: toDate, error: error.message });
    });
    return () => { active = false; };
  }, [fromDate, toDate]);

  const current = requestState.from === fromDate && requestState.to === toDate;
  const loading = !current;
  const error = current ? requestState.error : "";
  const report = current && !error ? summary : null;
  const readyCount = report?.latestAreaStatusCounts?.ready ?? 0;
  const improveCount = (report?.latestAreaStatusCounts?.should_improve ?? 0) + (report?.latestAreaStatusCounts?.must_improve ?? 0);
  const trend = useMemo(() => (report?.trend ?? []).map((item) => ({
    label: new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short" }).format(new Date(`${item.date}T00:00:00`)),
    value: item.averageScore,
  })), [report]);

  function exportReport() {
    if (!report) return;
    const rows = [
      ["ชื่อพื้นที่", "อาคาร", "ชั้น", "คะแนนเฉลี่ย (%)", "จำนวนการตรวจสอบ"],
      ...report.areas.map((area) => [area.name, area.building, area.floor, area.averageScore ?? "", area.inspectionCount]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `carecheck-report-${fromDate}-to-${toDate}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="carecheck-page reports-page">
      <div className="carecheck-page-heading">
        <div><div className="eyebrow"><span className="live-dot" /> ภาพรวมและการวิเคราะห์</div><h1>รายงานผล</h1><p>สรุปผลคะแนนและแนวโน้มการตรวจสอบพื้นที่</p></div>
        <button className="button-primary print-button" onClick={() => window.print()}><Printer size={16} /> พิมพ์รายงาน</button>
      </div>
      <div className="sample-inline-note">รายงานสรุปจากผลตรวจที่บันทึกใน CareCheck Backend · ไม่มีข้อมูลผู้ป่วย</div>
      <div className="report-toolbar">
        <span>ช่วงเวลารายงาน</span><label><CalendarDays size={14} /> ตั้งแต่<input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label><label>ถึง<input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></label>
        <button className="button-secondary export-button" type="button" disabled={!report} onClick={exportReport}><Download size={14} /> ส่งออก CSV</button>
      </div>
      {error && <p className="form-error page-error" role="alert">{error}</p>}
      <div className="report-metrics">
        <article className="report-metric-card"><span>คะแนนเฉลี่ยทุกการตรวจสอบ</span><strong>{loading ? "…" : report?.averageScore == null ? "—" : `${report.averageScore}%`}</strong><small>{loading ? "กำลังโหลด..." : error ? "ไม่สามารถโหลดข้อมูลได้" : `${report?.inspectionCount ?? 0} รายการในช่วงเวลาที่เลือก`}</small></article>
        <article className="report-metric-card positive"><span>พื้นที่พร้อมใช้งาน</span><strong>{loading ? "…" : error ? "—" : readyCount}</strong><small>คะแนนล่าสุดตั้งแต่ 90% ขึ้นไป</small></article>
        <article className="report-metric-card needs-improvement"><span>พื้นที่ควรปรับปรุง</span><strong>{loading ? "…" : error ? "—" : improveCount}</strong><small>คะแนนล่าสุดต่ำกว่า 90%</small></article>
        <article className="report-metric-card"><span>พื้นที่ที่มีผลตรวจ</span><strong>{loading ? "…" : error ? "—" : readyCount + improveCount}<small>{loading || error ? "" : ` / ${report?.areas.length ?? 0}`}</small></strong><small>นับจากผลล่าสุดต่อพื้นที่</small></article>
      </div>
      <section className="panel report-trend-panel">
        <div className="panel-heading"><div><h2>แนวโน้มคะแนนตามช่วงเวลา</h2><p>คะแนนเฉลี่ยต่อวันจากผลตรวจในช่วงที่เลือก</p></div><span className="report-legend"><i /> คะแนนความพร้อม</span></div>
        {loading ? <div className="empty-chart">กำลังโหลดรายงานจาก Backend...</div> : error ? <div className="empty-chart">ไม่สามารถโหลดข้อมูลรายงานได้</div> : <CareCheckTrendChart data={trend} emptyMessage="ไม่มีผลตรวจในช่วงวันที่เลือก" />}
      </section>
      <section className="management-card report-area-card">
        <div className="panel-heading"><div><h2>คะแนนเฉลี่ยแต่ละพื้นที่</h2><p>เรียงตามคะแนนเฉลี่ยในช่วงเวลาที่เลือก</p></div><TrendingUp size={18} className="report-heading-icon" /></div>
        {loading ? <div className="empty-state">กำลังโหลดข้อมูลพื้นที่...</div> : error ? <div className="empty-state">ไม่สามารถโหลดข้อมูลรายงานได้</div> : !report?.areas.length ? <div className="empty-state">ยังไม่มีพื้นที่หรือผลตรวจในช่วงเวลาที่เลือก</div> : <div className="report-area-list">
          {report.areas.map((area) => (
            <div className="report-area-row" key={area.id}>
              <div><strong>{area.name}</strong><span>{area.building} · ชั้น {area.floor}</span></div>
              {area.averageScore === null ? <span className="report-no-score">ไม่มีผลตรวจ</span> : <>
                <div className="report-score-track"><span className={area.averageScore >= 90 ? "good" : area.averageScore >= 70 ? "warning" : "danger"} style={{ width: `${area.averageScore}%` }} /></div>
                <strong className={`report-score-value ${area.averageScore >= 90 ? "good-text" : area.averageScore >= 70 ? "warning-text" : "danger-text"}`}>{area.averageScore}%</strong>
                <small>{area.inspectionCount} ครั้ง</small>
              </>}
              {area.averageScore !== null && (area.averageScore >= 90 ? <ArrowUpRight size={15} className="report-trend-icon up" /> : <ArrowDownRight size={15} className="report-trend-icon down" />)}
            </div>
          ))}
        </div>}
      </section>
      <p className="report-disclaimer">รายงานนี้แสดงข้อมูลจริงที่บันทึกใน CareCheck Backend · ไม่มีข้อมูลผู้ป่วยและไม่เชื่อมต่อ HIS</p>
    </div>
  );
}
