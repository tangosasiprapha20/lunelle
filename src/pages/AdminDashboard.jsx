import { ClipboardCheck, Settings, ShieldCheck, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import CareCheckOverview from "./CareCheckOverview.jsx";

export default function AdminDashboard() {
  return (
    <div className="admin-dashboard">
      <div className="admin-quick-actions">
        <Link to="/admin/users"><UsersRound size={17} /> จัดการบัญชีผู้ใช้</Link>
        <Link to="/areas"><ShieldCheck size={17} /> จัดการพื้นที่</Link>
        <Link to="/admin/checklists"><ClipboardCheck size={17} /> จัดการ Checklist</Link>
        <Link to="/settings"><Settings size={17} /> ตั้งค่าระบบ</Link>
      </div>
      <CareCheckOverview />
    </div>
  );
}
