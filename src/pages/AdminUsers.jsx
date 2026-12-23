import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Edit3, KeyRound, Plus, Search, ShieldCheck, UserRound, UserX } from "lucide-react";
import { useAuth } from "../auth/AuthContext.js";
import { careCheckApi } from "../auth/careCheckApi.js";
import { ROLE_LABELS } from "../auth/roleConfig.js";

const blankUser = { username: "", email: "", fullName: "", role: "inspector", status: "active", areaIds: [] };
const roleOptions = ["admin", "inspector", "executive"];

function UserForm({ value, areas, onClose, onSave, error, saving }) {
  const [form, setForm] = useState(value ?? blankUser);
  const [areaSearch, setAreaSearch] = useState("");
  const filteredAreas = areas.filter((area) => `${area.name} ${area.building}`.toLocaleLowerCase("th").includes(areaSearch.trim().toLocaleLowerCase("th")));

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function toggleArea(id) {
    setForm((current) => ({
      ...current,
      areaIds: current.areaIds.includes(id) ? current.areaIds.filter((areaId) => areaId !== id) : [...current.areaIds, id],
    }));
  }

  function submit(event) {
    event.preventDefault();
    onSave({ ...form, fullName: form.fullName.trim(), username: form.username.trim(), email: form.email.trim().toLowerCase() });
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="form-modal user-form-modal" role="dialog" aria-modal="true" aria-labelledby="user-form-title">
        <div className="modal-heading"><div><h2 id="user-form-title">{value ? "แก้ไขบัญชีผู้ใช้" : "เพิ่มบัญชีผู้ใช้"}</h2><p>{value ? "ปรับข้อมูลและสิทธิ์บัญชี" : "ระบบจะออกลิงก์ตั้งรหัสผ่านให้ผู้ใช้ โดยลิงก์ใช้ได้ครั้งเดียว"}</p></div><button className="modal-close" onClick={onClose} aria-label="ปิด">×</button></div>
        <form className="carecheck-form" onSubmit={submit}>
          <label>ชื่อ-นามสกุล <span>*</span><input name="fullName" value={form.fullName} onChange={update} required maxLength={150} /></label>
          <label>อีเมล <span>*</span><input type="email" name="email" value={form.email} onChange={update} required maxLength={254} /></label>
          {!value && <label>Username <span>*</span><input name="username" value={form.username} onChange={update} required minLength={3} maxLength={80} pattern="[A-Za-z0-9._-]+" autoComplete="off" /></label>}
          <label>Role <span>*</span><select name="role" value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value, areaIds: event.target.value === "inspector" ? current.areaIds : [] }))}>{roleOptions.map((role) => <option value={role} key={role}>{ROLE_LABELS[role]}</option>)}</select></label>
          {value && <label>สถานะบัญชี<select name="status" value={form.status} onChange={update}><option value="active">ใช้งาน</option><option value="inactive">ปิดใช้งาน</option></select></label>}
          {form.role === "inspector" && <div className="assignment-picker"><strong>พื้นที่ที่ได้รับมอบหมาย</strong><label className="management-search"><Search size={15} /><input value={areaSearch} onChange={(event) => setAreaSearch(event.target.value)} placeholder="ค้นหาพื้นที่" /></label><div className="assignment-list">{filteredAreas.map((area) => <label key={area.id}><input type="checkbox" checked={form.areaIds.includes(String(area.id))} onChange={() => toggleArea(String(area.id))} /><span><strong>{area.name}</strong><small>{area.building} · ชั้น {area.floor}</small></span></label>)}{filteredAreas.length === 0 && <small>ไม่พบพื้นที่ที่เปิดใช้งาน</small>}</div></div>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>ยกเลิก</button><button type="submit" className="button-primary" disabled={saving}>{saving ? "กำลังบันทึก..." : value ? "บันทึกการแก้ไข" : "สร้างบัญชี"}</button></div>
        </form>
      </section>
    </div>
  );
}

function ResetLinkDialog({ link, copied, onCopy, onClose }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="form-modal reset-link-modal" role="dialog" aria-modal="true" aria-labelledby="reset-link-title">
        <div className="modal-heading"><div><h2 id="reset-link-title">ลิงก์ตั้งรหัสผ่านชั่วคราว</h2><p>แสดงครั้งเดียว มีอายุ 30 นาที และใช้ได้ครั้งเดียว</p></div><button className="modal-close" onClick={onClose} aria-label="ปิด">×</button></div>
        <p className="reset-link-warning"><ShieldCheck size={16} /> ส่งลิงก์นี้ให้เจ้าของบัญชีผ่านช่องทางที่ปลอดภัย ห้ามส่งผ่านช่องทางสาธารณะ</p>
        <input className="reset-link-value" value={link} readOnly aria-label="ลิงก์รีเซ็ตรหัสผ่าน" onFocus={(event) => event.target.select()} />
        <div className="modal-actions"><button className="button-secondary" onClick={onClose}>ปิด</button><button className="button-primary" onClick={onCopy}><Copy size={15} /> {copied ? "คัดลอกแล้ว" : "คัดลอกลิงก์"}</button></div>
      </section>
    </div>
  );
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [areas, setAreas] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [resetLink, setResetLink] = useState("");
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");
    try {
      const [userResult, areaResult] = await Promise.all([careCheckApi.users.list(search), careCheckApi.areas.list()]);
      setUsers(userResult.users);
      setAreas(areaResult.areas);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const visibleUsers = useMemo(() => users.filter((item) =>
    [item.fullName, item.username, item.email].some((value) => value.toLocaleLowerCase("th").includes(search.trim().toLocaleLowerCase("th")))
  ), [users, search]);

  async function saveUser(value) {
    setSaving(true);
    setFormError("");
    try {
      if (editing.user) {
        await careCheckApi.users.update(editing.user.id, value);
      } else {
        const result = await careCheckApi.users.create(value);
        setResetLink(result.resetUrl);
      }
      setEditing(null);
      await loadData();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(item) {
    setPageError("");
    try {
      const nextStatus = item.status === "active" ? "inactive" : "active";
      await careCheckApi.users.setStatus(item.id, nextStatus);
      await loadData();
    } catch (error) {
      setPageError(error.message);
    }
  }

  async function issueReset(item) {
    setPageError("");
    try {
      const result = await careCheckApi.users.resetPassword(item.id);
      setResetLink(result.resetUrl);
      setCopied(false);
    } catch (error) {
      setPageError(error.message);
    }
  }

  async function copyResetLink() {
    try {
      await navigator.clipboard.writeText(resetLink);
      setCopied(true);
    } catch {
      setPageError("คัดลอกอัตโนมัติไม่ได้ กรุณาเลือกและคัดลอกลิงก์ด้วยตนเอง");
    }
  }

  return (
    <div className="carecheck-page">
      <div className="carecheck-page-heading"><div><div className="eyebrow"><span className="live-dot" /> ADMIN MANAGEMENT</div><h1>จัดการผู้ใช้งาน</h1><p>สร้างบัญชี กำหนด Role และมอบหมายพื้นที่ให้ Inspector</p></div><button className="button-primary" onClick={() => { setFormError(""); setEditing({ user: null }); }}><Plus size={16} /> เพิ่มบัญชี</button></div>
      <div className="sample-inline-note">ไม่มีการสมัคร Admin ด้วยตนเอง · ระบบไม่แสดงหรือส่งรหัสผ่านเริ่มต้น ลิงก์ตั้งรหัสผ่านใช้ครั้งเดียวและหมดอายุใน 30 นาที</div>
      {pageError && <p className="form-error page-error" role="alert">{pageError}</p>}
      <section className="management-card">
        <div className="management-toolbar"><label className="management-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาชื่อ Username หรืออีเมล" /></label><span className="result-count">{visibleUsers.length} บัญชี</span></div>
        {loading ? <div className="empty-state">กำลังโหลดบัญชีจาก Backend...</div> : visibleUsers.length === 0 ? <div className="empty-state"><UserRound size={24} /><strong>ไม่พบบัญชีผู้ใช้</strong><span>สร้างบัญชี Inspector หรือ Executive เพื่อเริ่มต้น</span></div> : (
          <div className="area-table-wrap"><table className="data-table users-table"><thead><tr><th>ชื่อผู้ใช้</th><th>Role</th><th>พื้นที่รับผิดชอบ</th><th>สถานะ</th><th>การจัดการ</th></tr></thead><tbody>
            {visibleUsers.map((item) => <tr key={item.id}>
              <td><div className="user-table-name"><span>{item.fullName.slice(0, 1)}</span><div><strong>{item.fullName}</strong><small>{item.username} · {item.email}</small></div></div></td>
              <td><span className={`role-badge ${item.role}`}>{ROLE_LABELS[item.role]}</span></td>
              <td>{item.role === "inspector" ? `${item.assignedAreaIds.length} พื้นที่` : "—"}</td>
              <td><span className={`account-status ${item.status}`}>{item.status === "active" ? "ใช้งาน" : "ปิดใช้งาน"}</span></td>
              <td><div className="table-actions"><button className="action-button" aria-label={`แก้ไข ${item.fullName}`} onClick={() => { setFormError(""); setEditing({ user: { ...item, areaIds: item.assignedAreaIds ?? [] } }); }}><Edit3 size={14} /></button><button className="action-button" aria-label={`รีเซ็ตรหัสผ่าน ${item.fullName}`} onClick={() => issueReset(item)}><KeyRound size={14} /></button>{item.id !== currentUser.id && <button className={`action-button ${item.status === "active" ? "danger" : ""}`} aria-label={`${item.status === "active" ? "ปิด" : "เปิด"}บัญชี ${item.fullName}`} onClick={() => toggleStatus(item)}>{item.status === "active" ? <UserX size={14} /> : <UserRound size={14} />}</button>}</div></td>
            </tr>)}
          </tbody></table></div>
        )}
      </section>
      {editing && <UserForm value={editing.user} areas={areas} onClose={() => setEditing(null)} onSave={saveUser} error={formError} saving={saving} />}
      {resetLink && <ResetLinkDialog link={resetLink} copied={copied} onCopy={copyResetLink} onClose={() => setResetLink("")} />}
    </div>
  );
}
