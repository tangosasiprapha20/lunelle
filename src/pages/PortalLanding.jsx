import { ArrowRight, ClipboardCheck, LayoutDashboard, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import CareCheckBrand from "../components/CareCheckBrand.jsx";
import ChristmasAtmosphere from "../components/ChristmasAtmosphere.jsx";
import ChristmasTree from "../components/ChristmasTree.jsx";
import { PORTALS } from "../auth/roleConfig.js";
import "../styles/Auth.css";

const portalCards = [
  { key: "admin", icon: ShieldCheck, className: "portal-admin" },
  { key: "inspector", icon: ClipboardCheck, className: "portal-inspector" },
  { key: "executive", icon: LayoutDashboard, className: "portal-executive" },
];

export default function PortalLanding() {
  return (
    <main className="portal-landing">
      <ChristmasAtmosphere />
      <header className="portal-header"><CareCheckBrand /><span className="environment-tag"><i /> ระบบตรวจสอบพื้นที่</span></header>
      <section className="portal-hero">
        <span className="portal-eyebrow"><span /> HOSPITAL AREA INSPECTION SYSTEM</span>
        <ChristmasTree className="portal-christmas-tree" />
        <h1>ยินดีต้อนรับสู่ <span>CareCheck</span></h1>
        <p>เลือก Portal ตามบทบาทของคุณ เพื่อเข้าสู่ระบบตรวจสอบความสะอาดและความพร้อมของพื้นที่</p>
      </section>
      <section className="portal-grid" aria-label="เลือกประเภทผู้ใช้งาน">
        {portalCards.map(({ key, icon: Icon, className }) => {
          const portal = PORTALS[key];
          return (
            <article className={`portal-card ${className}`} key={key}>
              <span className="portal-card-icon"><Icon size={23} strokeWidth={1.8} /></span>
              <span className="portal-card-label">{portal.label} PORTAL</span>
              <h2>{key === "admin" ? "ผู้ดูแลระบบ" : key === "inspector" ? "ผู้ตรวจสอบพื้นที่" : "ผู้บริหาร"}</h2>
              <p>{portal.description}</p>
              <Link to={portal.loginPath} className="portal-card-link">เข้าสู่ระบบ <ArrowRight size={16} /></Link>
            </article>
          );
        })}
      </section>
      <footer className="portal-footer"><span><ShieldCheck size={14} /> ระบบตัวอย่าง CareCheck · ไม่มีข้อมูลผู้ป่วย</span><Link to="/login/admin">สำหรับผู้ดูแลระบบ <ArrowRight size={13} /></Link></footer>
    </main>
  );
}
