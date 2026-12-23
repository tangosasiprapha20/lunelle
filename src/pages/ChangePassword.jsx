import { useState } from "react";
import { KeyRound, LockKeyhole } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CareCheckBrand from "../components/CareCheckBrand.jsx";
import ChristmasAtmosphere from "../components/ChristmasAtmosphere.jsx";
import { useAuth } from "../auth/AuthContext.js";
import { landingPath } from "../auth/roleConfig.js";
import "../styles/Auth.css";

export default function ChangePassword() {
  const { user, changePassword, logout } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }
    setBusy(true);
    try {
      await changePassword({ currentPassword, newPassword });
      navigate(landingPath(user.role), { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="credential-page"><ChristmasAtmosphere /><section className="credential-card">
      <CareCheckBrand to={landingPath(user?.role)} />
      <span className="credential-icon"><KeyRound size={21} /></span>
      <h1>ตั้งรหัสผ่านใหม่</h1>
      <p>{user?.mustChangePassword ? "เพื่อความปลอดภัย กรุณาเปลี่ยนรหัสผ่านก่อนเริ่มใช้งาน" : "เปลี่ยนรหัสผ่านสำหรับบัญชี CareCheck ของคุณ"}</p>
      <form className="credential-form" onSubmit={submit}>
        <label>รหัสผ่านปัจจุบัน<input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
        <label>รหัสผ่านใหม่<input type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required minLength={12} /></label>
        <label>ยืนยันรหัสผ่านใหม่<input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={12} /></label>
        <small>อย่างน้อย 12 ตัวอักษร และประกอบด้วยตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ และตัวเลข</small>
        {error && <div className="login-error" role="alert">{error}</div>}
        <button className="auth-primary-button" type="submit" disabled={busy}>{busy ? "กำลังบันทึก..." : "บันทึกรหัสผ่านใหม่"}</button>
      </form>
      {!user?.mustChangePassword && <button className="credential-logout" onClick={signOut}><LockKeyhole size={14} /> ออกจากระบบ</button>}
    </section></main>
  );
}
