import { Database, Info, ShieldCheck } from "lucide-react";

export default function CareCheckSettings() {
  return (
    <div className="carecheck-page">
      <div className="carecheck-page-heading"><div><div className="eyebrow"><span className="live-dot" /> การตั้งค่าระบบ</div><h1>ตั้งค่า</h1><p>ข้อมูลระบบและแนวทางความปลอดภัยของ CareCheck</p></div></div>
      <div className="settings-cards">
        <section className="management-card setting-info-card"><span className="setting-icon"><Database size={20} /></span><div><h2>การจัดเก็บข้อมูล</h2><p>บัญชีผู้ใช้ พื้นที่ Checklist และผลตรวจจัดเก็บผ่าน CareCheck Backend ใน MySQL สำหรับสภาพแวดล้อมพัฒนา ไม่เชื่อมต่อ HIS หรือเวชระเบียน</p></div></section>
        <section className="management-card setting-info-card"><span className="setting-icon"><ShieldCheck size={20} /></span><div><h2>เกณฑ์การให้คะแนน</h2><p>คะแนนคำนวณจากจำนวนรายการที่ผ่าน ÷ จำนวนรายการที่ตรวจสอบได้ โดยไม่นับรายการ N/A สถานะความพร้อมเริ่มที่ 90% และรายการความปลอดภัยที่ไม่ผ่านจะแสดงคำเตือนแยก</p></div></section>
        <section className="management-card setting-info-card"><span className="setting-icon"><Info size={20} /></span><div><h2>ข้อมูลและความเป็นส่วนตัว</h2><p>ใช้ข้อมูลจำลองเพื่อพัฒนาและสาธิตเท่านั้น ห้ามนำข้อมูลผู้ป่วยหรือข้อมูลระบุตัวบุคคลจริงเข้าระบบ</p></div></section>
      </div>
    </div>
  );
}
