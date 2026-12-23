import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function CareCheckBrand({ to = "/" }) {
  return (
    <Link className="auth-brand" to={to} aria-label="CareCheck">
      <span className="auth-brand-mark"><ShieldCheck size={24} strokeWidth={2.2} /></span>
      <span><strong>CareCheck</strong><small>AREA INSPECTION</small></span>
    </Link>
  );
}
