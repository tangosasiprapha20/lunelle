import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import CareCheckBrand from "../components/CareCheckBrand.jsx";
import { useAuth } from "./AuthContext.js";
import { landingPath, loginPathForUrl } from "./roleConfig.js";

function AuthLoading() {
  return <main className="auth-state"><span className="auth-spinner" /><p>กำลังตรวจสอบ Session...</p></main>;
}

export function PublicOnly({ children }) {
  const { status, user } = useAuth();
  if (status === "loading") return <AuthLoading />;
  if (status === "authenticated" && user?.mustChangePassword) return <Navigate to="/change-password" replace />;
  if (status === "authenticated") return <Navigate to={landingPath(user.role)} replace />;
  return children;
}

export function AuthGuard() {
  const { status, user, error, refresh } = useAuth();
  const location = useLocation();
  if (status === "loading") return <AuthLoading />;
  if (status === "error") {
    return (
      <main className="auth-state">
        <CareCheckBrand />
        <h1>เชื่อมต่อระบบยืนยันตัวตนไม่ได้</h1>
        <p>{error}</p>
        <button className="auth-primary-button" onClick={refresh}>ลองเชื่อมต่ออีกครั้ง</button>
        <Link to="/">กลับหน้าเลือก Portal</Link>
      </main>
    );
  }
  if (!user) return <Navigate to={loginPathForUrl(location.pathname)} state={{ from: location }} replace />;
  if (user.mustChangePassword && location.pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }
  return <Outlet />;
}

export function RoleGuard({ roles, children }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to={landingPath(user?.role)} replace />;
  return children;
}

export function RoleLandingRedirect() {
  const { user } = useAuth();
  return <Navigate to={landingPath(user?.role)} replace />;
}
