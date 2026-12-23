import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, Camera, Check, CheckCircle2, CircleHelp, ClipboardCheck, ImagePlus, ShieldAlert, Trash2 } from "lucide-react";
import { useCareCheck } from "../context/CareCheckContext.js";
import { careCheckApi } from "../auth/careCheckApi.js";
import { useAuth } from "../auth/AuthContext.js";
import { CHECKLIST_GROUPS } from "../data/careCheck.js";

const PHOTO_LIMIT = 3;
const PHOTO_SIZE_LIMIT = 400 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ANSWER_LABELS = [
  { value: "pass", label: "ผ่าน", icon: CheckCircle2 },
  { value: "fail", label: "ไม่ผ่าน", icon: AlertTriangle },
  { value: "na", label: "ไม่เกี่ยวข้อง", icon: CircleHelp },
];

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ file, name: file.name, dataUrl: reader.result });
    reader.onerror = () => reject(new Error(`อ่านไฟล์ ${file.name} ไม่สำเร็จ`));
    reader.readAsDataURL(file);
  });
}

export default function CareCheckInspection() {
  const { areas, saveInspection } = useCareCheck();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [areaId, setAreaId] = useState(searchParams.get("areaId") ?? "");
  const [groups, setGroups] = useState([]);
  const [checklistError, setChecklistError] = useState("");
  const [loadingChecklist, setLoadingChecklist] = useState(true);
  const [answers, setAnswers] = useState({});
  const [note, setNote] = useState("");
  const [photos, setPhotos] = useState([]);
  const [photoError, setPhotoError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [incompleteIds, setIncompleteIds] = useState([]);
  const [saved, setSaved] = useState(false);

  const activeGroups = useMemo(() => groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.active !== false),
  })).filter((group) => group.items.length > 0), [groups]);
  const items = useMemo(() => activeGroups.flatMap((group) => group.items.map((item) => ({
    ...item,
    groupId: group.code,
    groupLabel: group.name,
  }))), [activeGroups]);
  const score = useMemo(() => {
    const applicable = items.filter((item) => answers[item.code] && answers[item.code] !== "na");
    const passed = applicable.filter((item) => answers[item.code] === "pass").length;
    return applicable.length ? Math.round((passed / applicable.length) * 100) : 0;
  }, [items, answers]);
  const safetyFailures = useMemo(() => items.filter((item) => item.criticalSafety && answers[item.code] === "fail"), [items, answers]);
  const completedCount = items.filter((item) => answers[item.code]).length;
  const selectedArea = areas.find((area) => area.id === areaId);

  const loadChecklist = useCallback(async () => {
    setLoadingChecklist(true);
    setChecklistError("");
    try {
      const result = await careCheckApi.checklist.list();
      setGroups(result.categories ?? []);
    } catch (error) {
      setGroups(CHECKLIST_GROUPS.map((group) => ({
        id: group.id,
        code: group.id,
        name: group.label,
        items: group.items.map((item) => ({
          id: item.id,
          code: item.id,
          label: item.label,
          criticalSafety: Boolean(item.critical),
          active: true,
        })),
      })));
      setChecklistError("");
    } finally {
      setLoadingChecklist(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadChecklist();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadChecklist]);

  async function addPhotos(event) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    setPhotoError("");
    if (photos.length + files.length > PHOTO_LIMIT) {
      setPhotoError(`แนบรูปได้ไม่เกิน ${PHOTO_LIMIT} รูปต่อการตรวจสอบ`);
      return;
    }
    const oversized = files.find((file) => file.size > PHOTO_SIZE_LIMIT);
    if (oversized) {
      setPhotoError(`ไฟล์ ${oversized.name} มีขนาดเกิน 400 KB กรุณาเลือกไฟล์ที่มีขนาดเล็กลง`);
      return;
    }
    const invalid = files.find((file) => !ALLOWED_IMAGE_TYPES.has(file.type));
    if (invalid) {
      setPhotoError(`ไฟล์ ${invalid.name} ไม่ใช่รูปภาพ`);
      return;
    }
    try {
      const loaded = await Promise.all(files.map(readImage));
      setPhotos((current) => [...current, ...loaded]);
    } catch (error) {
      setPhotoError(error.message);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitError("");
    const missing = items.filter((item) => !answers[item.code]).map((item) => item.code);
    if (!selectedArea || items.length === 0 || missing.length > 0) {
      setIncompleteIds(missing);
      setSubmitError(!selectedArea ? "กรุณาเลือกพื้นที่ก่อนบันทึกผล" : items.length === 0 ? "ยังไม่มี Checklist ที่เปิดใช้งาน" : "กรุณาเลือกสถานะให้ครบทุกข้อ");
      document.querySelector(".checklist-missing")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    try {
      await saveInspection({
        areaId: selectedArea.id,
        answers,
        note: note.trim(),
        photos,
      });
      setSaved(true);
      setTimeout(() => navigate("/history"), 900);
    } catch (error) {
      setSubmitError(`บันทึกผลไม่สำเร็จ: ${error.message}`);
    }
  }

  const statusLabel = score >= 90 ? "พร้อมใช้งาน" : score >= 70 ? "ควรปรับปรุง" : "ต้องปรับปรุง";

  return (
    <div className="carecheck-page">
      <div className="carecheck-page-heading">
        <div><div className="eyebrow"><span className="live-dot" /> แบบฟอร์มตรวจสอบ</div><h1>ตรวจสอบพื้นที่</h1><p>ประเมินความพร้อมของพื้นที่ตามรายการตรวจสอบมาตรฐาน</p></div>
        <div className="checklist-progress"><span>{completedCount} / {items.length}</span><small>รายการที่ตอบแล้ว</small></div>
      </div>
      <div className="sample-inline-note">บันทึกผลการตรวจสอบไปยัง CareCheck Backend · ข้อมูลในระบบพัฒนานี้เป็นข้อมูลจำลองและไม่มีข้อมูลผู้ป่วย</div>
      {checklistError && (
        <div className="management-card" role="alert">
          <p className="form-error page-error">โหลด Checklist ไม่สำเร็จ: {checklistError}</p>
          <button type="button" className="button-secondary" onClick={loadChecklist}>โหลด Checklist อีกครั้ง</button>
        </div>
      )}

      {areas.length === 0 ? (
        <section className="management-card no-area-card"><Building2Icon /><strong>ยังไม่มีพื้นที่ให้ตรวจสอบ</strong><span>{user.role === "admin" ? "เพิ่มพื้นที่ก่อนเริ่มทำ Checklist" : "ติดต่อ Admin เพื่อกำหนดพื้นที่ที่ได้รับมอบหมาย"}</span>{user.role === "admin" && <button className="button-primary" type="button" onClick={() => navigate("/areas")}>ไปจัดการพื้นที่</button>}</section>
      ) : (
        <form className="inspection-form" onSubmit={submit}>
          <section className="management-card inspection-meta-card">
            <div className="panel-heading"><div><h2>ข้อมูลการตรวจสอบ</h2><p>ระบุพื้นที่และผู้ดำเนินการตรวจสอบ</p></div><span className="form-step">01 / 03</span></div>
            <div className="inspection-meta-fields">
              <label>พื้นที่ที่ตรวจสอบ <span>*</span>
                <select value={areaId} onChange={(event) => setAreaId(event.target.value)} required>
                  <option value="">เลือกพื้นที่</option>
                  {areas.map((area) => <option value={area.id} key={area.id}>{area.name} · {area.building} ชั้น {area.floor}</option>)}
                </select>
              </label>
              <label>ผู้ตรวจสอบ<input value={user.fullName || user.name || user.username || "ผู้ใช้งาน"} readOnly /></label>
              <label>วันที่และเวลา<input value={new Intl.DateTimeFormat("th-TH", { dateStyle: "long", timeStyle: "short" }).format(new Date())} readOnly /></label>
            </div>
            {selectedArea && <div className="selected-area-info"><span>{selectedArea.type}</span><span>{selectedArea.building} · ชั้น {selectedArea.floor}</span>{selectedArea.details && <span>{selectedArea.details}</span>}</div>}
          </section>

          <section className="management-card checklist-card">
            <div className="panel-heading"><div><h2>รายการตรวจสอบ</h2><p>เลือกสถานะให้ครบทุกข้อก่อนบันทึกผล</p></div><span className="form-step">02 / 03</span></div>
            {loadingChecklist ? <div className="empty-state">กำลังโหลด Checklist จาก Backend...</div> : checklistError ? (
              <div className="empty-state">ไม่สามารถแสดงรายการตรวจสอบได้ กรุณาลองโหลด Checklist อีกครั้ง</div>
            ) : activeGroups.length === 0 ? (
              <div className="empty-state">ยังไม่มีรายการ Checklist ที่เปิดใช้งานในระบบ</div>
            ) : <div className="checklist-groups">
              {activeGroups.map((group, groupIndex) => (
                <fieldset className="checklist-group" key={group.id}>
                  <legend><span className="group-number">0{groupIndex + 1}</span><span>{group.name}</span></legend>
                  {group.items.map((item) => (
                    <div className={`checklist-row ${incompleteIds.includes(item.code) ? "checklist-missing" : ""}`} key={item.id}>
                      <div className="checklist-item-label"><span>{item.label}</span>{item.criticalSafety && <span className="critical-tag"><ShieldAlert size={12} /> สำคัญด้านความปลอดภัย</span>}</div>
                      <div className="checklist-options" role="radiogroup" aria-label={item.label}>
                        {ANSWER_LABELS.map(({ value, label, icon: Icon }) => (
                          <label className={`check-option ${answers[item.code] === value ? `selected ${value}` : ""}`} key={value}>
                            <input type="radio" name={item.code} value={value} checked={answers[item.code] === value} onChange={() => { setAnswers((current) => ({ ...current, [item.code]: value })); setIncompleteIds((current) => current.filter((id) => id !== item.code)); }} />
                            <Icon size={14} /><span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </fieldset>
              ))}
            </div>}
            <div className={`live-score ${safetyFailures.length ? "has-safety-warning" : ""}`}>
              <div><span>คะแนนความพร้อมปัจจุบัน</span><strong>{score}%</strong></div>
              <span className={`score-state ${score >= 90 ? "good" : score >= 70 ? "warning" : "danger"}`}>{statusLabel}</span>
              <small>สูตร: จำนวนรายการที่ผ่าน ÷ จำนวนรายการที่ตรวจสอบได้ · ไม่รวม N/A</small>
            </div>
            {safetyFailures.length > 0 && <div className="safety-warning" role="alert"><ShieldAlert size={18} /><div><strong>พบรายการความปลอดภัยที่ไม่ผ่าน</strong><span>{safetyFailures.map((item) => item.label).join(" · ")} แม้คะแนนรวมจะสูง ระบบจะแสดงคำเตือนนี้แยกต่างหาก</span></div></div>}
          </section>

          <section className="management-card evidence-card">
            <div className="panel-heading"><div><h2>หมายเหตุและรูปภาพหลักฐาน</h2><p>ข้อมูลเพิ่มเติมประกอบผลการตรวจสอบ</p></div><span className="form-step">03 / 03</span></div>
            <label className="note-field">หมายเหตุ<textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} maxLength={1000} placeholder="ระบุรายละเอียดเพิ่มเติมหรือรายการที่ควรติดตาม" /></label>
            <div className="evidence-upload">
              <label className="upload-dropzone"><ImagePlus size={21} /><strong>เพิ่มรูปภาพหลักฐาน</strong><span>JPG, PNG หรือ WEBP · ไม่เกิน 400 KB ต่อรูป · สูงสุด {PHOTO_LIMIT} รูป</span><input type="file" accept="image/*" multiple onChange={addPhotos} /></label>
              {photoError && <p className="form-error" role="alert">{photoError}</p>}
              {photos.length > 0 && <div className="photo-preview-list">{photos.map((photo, index) => <div className="photo-preview" key={`${photo.name}-${index}`}><img src={photo.dataUrl} alt={`ตัวอย่างรูปหลักฐาน ${index + 1}: ${photo.name}`} /><span title={photo.name}>{photo.name}</span><button type="button" onClick={() => setPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))} aria-label={`ลบรูป ${photo.name}`}><Trash2 size={14} /></button></div>)}</div>}
            </div>
          </section>
          {submitError && <p className="form-error page-error" role="alert">{submitError}</p>}
          {saved && <p className="saved-message" role="status"><Check size={17} /> บันทึกผลการตรวจสอบแล้ว กำลังเปิดประวัติ...</p>}
          <div className="inspection-submit-row"><span><Camera size={15} /> บันทึกผลแล้วสามารถดูรายละเอียดและรูปภาพได้ในประวัติการตรวจสอบ</span><button type="submit" className="button-primary" disabled={saved || loadingChecklist || items.length === 0}><ClipboardCheck size={17} /> บันทึกผลการตรวจสอบ</button></div>
        </form>
      )}
    </div>
  );
}

function Building2Icon() {
  return <ClipboardCheck size={29} />;
}
