import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import CareCheckBrand from "../components/CareCheckBrand.jsx";
import ChristmasAtmosphere from "../components/ChristmasAtmosphere.jsx";
import ChristmasTree from "../components/ChristmasTree.jsx";
import { useAuth } from "../auth/AuthContext.js";
import { PORTALS, landingPath } from "../auth/roleConfig.js";
import "../styles/Auth.css";

const displayNames = {
  admin: "ผู้ดูแลระบบ",
  inspector: "ผู้ตรวจสอบพื้นที่",
  executive: "ผู้บริหาร",
};

export default function RoleLogin() {
  const { portal: portalKey } = useParams();
  const portal = PORTALS[portalKey];
  const navigate = useNavigate();
  const { login, status, user } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!portal) return <Navigate to="/" replace />;
  if (status === "authenticated" && user) {
    return <Navigate to={user.mustChangePassword ? "/change-password" : landingPath(user.role)} replace />;
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const signedInUser = await login(portalKey, { username: username.trim(), password });
      navigate(signedInUser.mustChangePassword ? "/change-password" : landingPath(signedInUser.role), { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={`login-page login-${portalKey}`}>
      <ChristmasAtmosphere />
      <div className="login-side-art">
        <CareCheckBrand />
        <ChristmasTree className="login-christmas-tree" />
        <div className="login-art-copy"><span>CARECHECK · {portal.label.toUpperCase()} PORTAL</span><h1>พื้นที่ที่พร้อม<br />เริ่มต้นจาก<br /><em>การใส่ใจ</em></h1><p>ระบบตรวจสอบความสะอาดและความพร้อมของพื้นที่ เพื่อสภาพแวดล้อมที่ดีสำหรับทุกคน</p></div>
        <div className="login-art-orbit"><div className="orbit-circle orbit-one" /><div className="orbit-circle orbit-two" /><span className="orbit-shield"><LockKeyhole size={28} /></span></div>
        <div className="login-side-note"><span className="secure-dot" /> Secure CareCheck access</div>
      </div>
      <section className="login-main">
        <div className="login-form-wrap">
          <div className="login-mobile-brand">
            <CareCheckBrand />
            <ChristmasTree className="login-mobile-christmas-tree" />
          </div>
          <Link className="login-back-link" to="/"><span>←</span> กลับไปเลือก Portal</Link>
          <div className="login-title-block"><span className="login-role-pill">{portal.label} PORTAL</span><h2>เข้าสู่ระบบ</h2><p>ลงชื่อเข้าใช้สำหรับ{displayNames[portalKey]}</p></div>
          <form className="login-form" onSubmit={submit}>
            <label>Username หรือ Email
              <span className="login-input-wrap"><UserRound size={17} /><input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="กรอก Username หรือ Email" required /></span>
            </label>
            <label>Password
              <span className="login-input-wrap"><LockKeyhole size={17} /><input autoComplete="current-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="กรอกรหัสผ่าน" required /><button className="password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
            </label>
            {error && <div className="login-error" role="alert">{error}</div>}
            <button type="submit" className="auth-primary-button login-submit" disabled={submitting}>{submitting ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}</button>
          </form>
          <p className="login-security-note"><LockKeyhole size={14} /> เชื่อมต่อระบบยืนยันตัวตนอย่างปลอดภัย · ไม่มี Remember Me บนอุปกรณ์นี้</p>
        </div>
        <footer className="login-main-footer">© CareCheck · Hospital Area Inspection System</footer>
      </section>
    </main>
  );
}
