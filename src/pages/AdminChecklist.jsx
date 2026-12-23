import { useCallback, useEffect, useState } from "react";
import { Check, ClipboardCheck, Save, ShieldAlert } from "lucide-react";
import { careCheckApi } from "../auth/careCheckApi.js";

export default function AdminChecklist() {
  const [categories, setCategories] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const result = await careCheckApi.checklist.list();
      setCategories(result.categories);
      setDrafts(Object.fromEntries(result.categories.flatMap((category) => category.items.map((item) => [item.id, {
        label: item.label,
        criticalSafety: item.criticalSafety,
        active: item.active ?? true,
        categoryId: category.id,
      }]))));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function update(id, property, value) {
    setDrafts((current) => ({ ...current, [id]: { ...current[id], [property]: value } }));
  }

  async function save(item) {
    const draft = drafts[item.id];
    setSavingId(item.id);
    setError("");
    setNotice("");
    try {
      await careCheckApi.checklist.updateItem(item.id, draft);
      setNotice("บันทึก Checklist แล้ว");
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingId("");
    }
  }

  return (
    <div className="carecheck-page">
      <div className="carecheck-page-heading"><div><div className="eyebrow"><span className="live-dot" /> ADMIN MANAGEMENT</div><h1>จัดการ Checklist</h1><p>ปรับรายการตรวจสอบและกำหนดรายการสำคัญด้านความปลอดภัย</p></div></div>
      <div className="sample-inline-note">การเปลี่ยนรายการจะมีผลกับการตรวจสอบครั้งถัดไป และไม่แก้ไขผลตรวจย้อนหลัง</div>
      {error && <p className="form-error page-error" role="alert">{error}</p>}
      {notice && <p className="saved-message" role="status"><Check size={15} />{notice}</p>}
      {loading ? <section className="management-card empty-state">กำลังโหลด Checklist จาก Backend...</section> : categories.length === 0 ? <section className="management-card empty-state"><ClipboardCheck size={25} /><strong>ยังไม่มี Checklist</strong><span>ให้รัน `npm --prefix backend run db:seed` เพื่อเตรียมหมวดและรายการตัวอย่าง</span></section> : categories.map((category) => (
        <section className="management-card checklist-admin-card" key={category.id}>
          <div className="panel-heading"><div><h2>{category.name}</h2><p>{category.items.length} รายการ</p></div></div>
          {category.items.map((item) => {
            const draft = drafts[item.id] ?? item;
            return <div className="checklist-admin-row" key={item.id}>
              <div className="checklist-admin-main"><input value={draft.label} onChange={(event) => update(item.id, "label", event.target.value)} aria-label={`ชื่อรายการ ${item.label}`} maxLength={500} /><div className="checklist-admin-flags">
                <label><input type="checkbox" checked={draft.criticalSafety} onChange={(event) => update(item.id, "criticalSafety", event.target.checked)} /><ShieldAlert size={13} /> รายการความปลอดภัยสำคัญ</label>
                <label><input type="checkbox" checked={draft.active} onChange={(event) => update(item.id, "active", event.target.checked)} /> เปิดใช้งาน</label>
              </div></div>
              <button className="button-secondary compact-button" onClick={() => save({ ...item, categoryId: category.id })} disabled={savingId === item.id}><Save size={13} />{savingId === item.id ? "กำลังบันทึก" : "บันทึก"}</button>
            </div>;
          })}
        </section>
      ))}
    </div>
  );
}
