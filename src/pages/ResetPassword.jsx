import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CareCheckBrand from "../components/CareCheckBrand.jsx";
import ChristmasAtmosphere from "../components/ChristmasAtmosphere.jsx";
import { useAuth } from "../auth/AuthContext.js";
import "../styles/Auth.css";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const { resetPassword, refresh } = useAuth();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }
    setBusy(true);
    try {
      await resetPassword({ token, newPassword: password });
      await refresh();
      setDone(true);
      window.setTimeout(() => navigate("/", { replace: true }), 1400);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="credential-page"><ChristmasAtmosphere /><section className="credential-card">
      <CareCheckBrand />
      <span className="credential-icon"><KeyRound size={21} /></span>
      <h1>กำหนดรหัสผ่านใหม่</h1>
      <p>ตั้งรหัสผ่านใหม่สำหรับบัญชี CareCheck ของคุณ</p>
      {done ? <div className="login-success" role="status">เปลี่ยนรหัสผ่านแล้ว กรุณาเข้าสู่ระบบใหม่</div> : (
        <form className="credential-form" onSubmit={submit}>
          <label>รหัสผ่านใหม่<input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={12} /></label>
          <label>ยืนยันรหัสผ่านใหม่<input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={12} /></label>
          <small>อย่างน้อย 12 ตัวอักษร และประกอบด้วยตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ และตัวเลข</small>
          {error && <div className="login-error" role="alert">{error}</div>}
          <button className="auth-primary-button" type="submit" disabled={busy || !token}>{busy ? "กำลังบันทึก..." : "บันทึกรหัสผ่านใหม่"}</button>
          {!token && <p className="login-error">ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้อง</p>}
        </form>
      )}
      <Link className="login-back-link credential-back" to="/">กลับหน้าเลือก Portal</Link>
    </section></main>
  );
}
