import { useEffect, useState } from "react";
import { AlertTriangle, CalendarDays, Image as ImageIcon, Search, ShieldAlert, X } from "lucide-react";
import { formatDateTime } from "../data/careCheck.js";
import { careCheckApi } from "../auth/careCheckApi.js";

const ANSWER_TEXT = { pass: "ผ่าน", fail: "ไม่ผ่าน", na: "ไม่เกี่ยวข้อง" };
const STATUS_TEXT = { ready: "พร้อมใช้งาน", should_improve: "ควรปรับปรุง", must_improve: "ต้องปรับปรุง" };
const STATUS_CODES = { "พร้อมใช้งาน": "ready", "ควรปรับปรุง": "should_improve", "ต้องปรับปรุง": "must_improve" };

function InspectionDetails({ inspection, onClose }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="form-modal history-detail-modal" role="dialog" aria-modal="true" aria-labelledby="history-detail-title">
        <div className="modal-heading">
          <div><h2 id="history-detail-title">{inspection.areaName}</h2><p>{inspection.building} · ชั้น {inspection.floor} · {formatDateTime(inspection.createdAt)}</p></div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="ปิดรายละเอียด"><X size={18} /></button>
        </div>
        <div className="history-detail-summary">
          <span><strong>{inspection.score}%</strong> คะแนน</span><span className={`score-state ${inspection.score >= 90 ? "good" : inspection.score >= 70 ? "warning" : "danger"}`}>{inspection.status}</span><span>ผู้ตรวจสอบ: {inspection.inspector}</span>
        </div>
        {inspection.safetyFailures?.length > 0 && <div className="safety-warning compact-warning"><ShieldAlert size={18} /><div><strong>คำเตือนด้านความปลอดภัย</strong><span>{inspection.safetyFailures.map((item) => item.label).join(" · ")}</span></div></div>}
        <div className="detail-checklist">
          {(inspection.results ?? []).map((item) => (
            <div className="detail-answer-row" key={item.code}><span>{item.category} · {item.label}{item.criticalSafety && <small className="critical-tag"><ShieldAlert size={11} /> สำคัญด้านความปลอดภัย</small>}</span><strong className={`answer-${item.result}`}>{ANSWER_TEXT[item.result] ?? "ไม่ระบุ"}</strong></div>
          ))}
        </div>
        {inspection.note && <div className="detail-note"><strong>หมายเหตุ</strong><p>{inspection.note}</p></div>}
        <div className="detail-photos"><strong><ImageIcon size={15} /> รูปภาพหลักฐาน ({inspection.photos?.length ?? 0})</strong>
          {inspection.photos?.length ? <div className="photo-preview-list">{inspection.photos.map((photo, index) => {
            const imageUrl = `${(import.meta.env.VITE_CARECHECK_API_URL ?? "").replace(/\/+$/, "")}${photo.url}`;
            return <a className="history-photo" href={imageUrl} target="_blank" rel="noreferrer" key={photo.id}><img src={imageUrl} alt={`หลักฐาน ${index + 1}: ${photo.name}`} /><span>{photo.name}</span></a>;
          })}</div> : <p>ไม่มีรูปภาพหลักฐาน</p>}
        </div>
      </section>
    </div>
  );
}

export default function CareCheckHistory() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ทั้งหมด");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ inspections: [], pagination: { page: 1, limit: 100, total: 0 } });
  const [requestState, setRequestState] = useState({ key: "", error: "" });
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const inspections = result.inspections;
  const totalPages = Math.max(1, Math.ceil(result.pagination.total / result.pagination.limit));
  const requestKey = JSON.stringify([page, search, fromDate, toDate, statusFilter]);
  const loading = requestState.key !== requestKey;
  const pageError = loading ? "" : requestState.error;

  useEffect(() => {
    let active = true;
    const params = { page: String(page), limit: "100" };
    if (search.trim()) params.q = search.trim();
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    if (statusFilter !== "ทั้งหมด") params.status = STATUS_CODES[statusFilter];
    careCheckApi.inspections.list(params).then((response) => {
      if (!active) return;
      setResult({
        ...response,
        inspections: response.inspections.map((inspection) => ({
          ...inspection,
          status: STATUS_TEXT[inspection.status] ?? inspection.status,
          safetyFailures: inspection.hasCriticalSafetyFailure ? [{ label: "พบรายการความปลอดภัยไม่ผ่าน" }] : [],
        })),
      });
      setRequestState({ key: requestKey, error: "" });
    }).catch((error) => {
      if (active) setRequestState({ key: requestKey, error: error.message });
    });
    return () => { active = false; };
  }, [page, search, fromDate, toDate, statusFilter, requestKey]);

  async function openDetails(inspection) {
    setSelected(inspection);
    setDetailLoading(true);
    setDetailError("");
    try {
      const response = await careCheckApi.inspections.detail(inspection.id);
      setSelected({
        ...response.inspection,
        status: STATUS_TEXT[response.inspection.status] ?? response.inspection.status,
        photos: response.inspection.images,
        safetyFailures: response.inspection.results
          .filter((item) => item.criticalSafety && item.result === "fail")
          .map((item) => ({ label: item.label })),
      });
    } catch (error) {
      setDetailError(error.message);
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div className="carecheck-page">
      <div className="carecheck-page-heading"><div><div className="eyebrow"><span className="live-dot" /> บันทึกย้อนหลัง</div><h1>ประวัติการตรวจสอบ</h1><p>ค้นหาและทบทวนผลการตรวจสอบพื้นที่ที่ผ่านมา</p></div><div className="history-total">{result.pagination.total}<span> รายการ</span></div></div>
      <div className="sample-inline-note">ประวัติดึงจาก CareCheck Backend · ข้อมูลในระบบพัฒนานี้เป็นข้อมูลจำลองและไม่มีข้อมูลผู้ป่วย</div>

      <section className="management-card">
        <div className="history-filters">
          <label className="management-search"><Search size={17} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="ค้นหาพื้นที่หรือผู้ตรวจสอบ" aria-label="ค้นหาประวัติ" /></label>
          <label className="filter-select-label">สถานะ
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} aria-label="กรองตามสถานะ">
              {["ทั้งหมด", "พร้อมใช้งาน", "ควรปรับปรุง", "ต้องปรับปรุง"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="date-filter-field"><CalendarDays size={15} /><span>ตั้งแต่</span><input type="date" value={fromDate} onChange={(event) => { setFromDate(event.target.value); setPage(1); }} aria-label="วันที่เริ่มต้น" /></label>
          <label className="date-filter-field"><CalendarDays size={15} /><span>ถึง</span><input type="date" value={toDate} onChange={(event) => { setToDate(event.target.value); setPage(1); }} aria-label="วันที่สิ้นสุด" /></label>
        </div>
        {pageError && <p className="form-error page-error" role="alert">{pageError}</p>}
        {loading ? <div className="empty-state">กำลังค้นหาประวัติจาก Backend...</div> : pageError ? null : inspections.length === 0 ? <div className="empty-state"><Search size={24} /><strong>ไม่พบประวัติการตรวจสอบ</strong><span>ลองปรับคำค้นหาหรือตัวกรองวันที่</span></div> : (
          <div className="area-table-wrap">
            <table className="data-table history-table">
              <thead><tr><th>วันและเวลาตรวจสอบ</th><th>พื้นที่</th><th>ผู้ตรวจสอบ</th><th>คะแนน</th><th>สถานะ</th><th>รายละเอียด</th></tr></thead>
              <tbody>{inspections.map((inspection) => (
                <tr key={inspection.id}>
                  <td>{formatDateTime(inspection.createdAt)}</td>
                  <td><strong>{inspection.areaName}</strong><small>{inspection.building} · ชั้น {inspection.floor}</small>{inspection.safetyFailures?.length > 0 && <span className="safety-inline"><AlertTriangle size={12} />พบรายการความปลอดภัย</span>}</td>
                  <td>{inspection.inspector}</td><td><strong>{inspection.score}%</strong></td>
                  <td><span className={`score-state ${inspection.score >= 90 ? "good" : inspection.score >= 70 ? "warning" : "danger"}`}>{inspection.status}</span></td>
                  <td><button className="button-secondary compact-button" onClick={() => openDetails(inspection)}>ดูรายละเอียด</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {result.pagination.total > result.pagination.limit && <div className="history-pagination"><button className="button-secondary compact-button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)}>ก่อนหน้า</button><span>หน้า {page} / {totalPages}</span><button className="button-secondary compact-button" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)}>ถัดไป</button></div>}
      </section>
      {detailError && selected && <div className="modal-backdrop" role="presentation"><section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="history-error-title"><div className="modal-heading"><h2 id="history-error-title">ไม่สามารถโหลดรายละเอียด</h2><button className="modal-close" onClick={() => { setSelected(null); setDetailError(""); }} aria-label="ปิด"><X size={18} /></button></div><p className="form-error" role="alert">{detailError}</p><div className="modal-actions"><button className="button-secondary" onClick={() => { setSelected(null); setDetailError(""); }}>ปิด</button><button className="button-primary" onClick={() => openDetails(selected)}>ลองอีกครั้ง</button></div></section></div>}
      {selected && !detailError && (detailLoading ? <div className="modal-backdrop" role="presentation"><section className="form-modal empty-state" role="status">กำลังโหลดรายละเอียดการตรวจสอบ...</section></div> : <InspectionDetails inspection={selected} onClose={() => setSelected(null)} />)}
    </div>
  );
}
