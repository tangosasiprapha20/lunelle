import { ClipboardCheck, Clock3, MapPin, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { useCareCheck } from "../context/CareCheckContext.js";

export default function InspectorDashboard() {
  const { areas, inspections } = useCareCheck();
  const checkedAreaIds = new Set(inspections.map((inspection) => inspection.areaId));
  const todoAreas = areas.filter((area) => !checkedAreaIds.has(area.id));
  const latest = inspections.slice(0, 5);

  return (
    <div className="carecheck-page inspector-dashboard">
      <div className="carecheck-page-heading"><div><div className="eyebrow"><span className="live-dot" /> INSPECTOR WORKSPACE</div><h1>พื้นที่ที่ได้รับมอบหมาย</h1><p>รายการพื้นที่และผลตรวจล่าสุดของคุณ</p></div><Link to="/inspection" className="button-primary"><ClipboardCheck size={16} /> เริ่มตรวจสอบ</Link></div>
      <div className="sample-inline-note">ข้อมูลพื้นที่และรายการตรวจสอบดึงจาก Backend ตามบัญชีที่เข้าสู่ระบบ</div>
      <section className="inspector-stat-grid">
        <article className="report-metric-card"><span>พื้นที่รับผิดชอบ</span><strong>{areas.length}</strong><small>พื้นที่ที่ Admin มอบหมาย</small></article>
        <article className="report-metric-card positive"><span>ตรวจแล้ว</span><strong>{checkedAreaIds.size}</strong><small>พื้นที่ที่มีผลตรวจของคุณ</small></article>
        <article className="report-metric-card needs-improvement"><span>รอตรวจ</span><strong>{todoAreas.length}</strong><small>เริ่มทำ Checklist ได้ทันที</small></article>
      </section>
      <section className="management-card assigned-area-card">
        <div className="panel-heading"><div><h2>รายการพื้นที่</h2><p>แสดงเฉพาะพื้นที่ที่ Admin มอบหมายให้คุณ</p></div></div>
        {areas.length === 0 ? <div className="empty-state"><MapPin size={24} /><strong>ยังไม่มีพื้นที่ที่ได้รับมอบหมาย</strong><span>ติดต่อ Admin เพื่อกำหนดพื้นที่รับผิดชอบ</span></div> : <div className="assigned-area-list">
          {areas.map((area) => {
            const lastInspection = inspections.find((inspection) => inspection.areaId === area.id);
            return <article className="assigned-area-row" key={area.id}>
              <span className="table-icon"><MapPin size={16} /></span>
              <div><strong>{area.name}</strong><span>{area.building} · ชั้น {area.floor} · {area.type}</span></div>
              {lastInspection ? <span className={`score-state ${lastInspection.score >= 90 ? "good" : lastInspection.score >= 70 ? "warning" : "danger"}`}>ตรวจล่าสุด {lastInspection.score}%</span> : <span className="account-status inactive">รอตรวจ</span>}
              <Link to={`/inspection?areaId=${encodeURIComponent(area.id)}`} className="button-secondary compact-button">ทำ Checklist</Link>
            </article>;
          })}
        </div>}
      </section>
      <section className="management-card inspector-recent-card">
        <div className="panel-heading"><div><h2>ผลตรวจล่าสุดของฉัน</h2><p>ประวัติที่บันทึกโดยบัญชีนี้</p></div><Link to="/history" className="text-button">ดูทั้งหมด <Clock3 size={14} /></Link></div>
        {latest.length === 0 ? <div className="empty-state"><ClipboardCheck size={24} /><span>ยังไม่มีประวัติการตรวจสอบ</span></div> : latest.map((item) => <div className="assigned-area-row" key={item.id}>
          <span className={item.safetyFailures.length ? "attention-status-icon red" : "table-icon"}>{item.safetyFailures.length ? <ShieldAlert size={16} /> : <ClipboardCheck size={16} />}</span>
          <div><strong>{item.areaName}</strong><span>{new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.createdAt))}</span></div>
          <span className={`score-state ${item.score >= 90 ? "good" : item.score >= 70 ? "warning" : "danger"}`}>{item.score}% · {item.status}</span>
        </div>)}
      </section>
    </div>
  );
}
