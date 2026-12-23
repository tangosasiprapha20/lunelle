
import { useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ArrowUpRight,
  ClipboardCheck,
  Clock3,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

import { useCareCheck } from "../context/CareCheckContext.js";
import { useAuth } from "../auth/AuthContext.js";
import { ROLE_LABELS } from "../auth/roleConfig.js";
import ChristmasAtmosphere from "../components/ChristmasAtmosphere.jsx";
import ChristmasTree from "../components/ChristmasTree.jsx";

import "./CareCheckDashboard.css";

const navigationByRole = {
  admin: [
    { label: "Dashboard", icon: LayoutDashboard, to: "/admin/dashboard" },
    { label: "จัดการพื้นที่", icon: UsersRound, to: "/areas" },
    { label: "ตรวจสอบพื้นที่", icon: ClipboardCheck, to: "/inspection" },
    { label: "ประวัติการตรวจสอบ", icon: Clock3, to: "/history" },
    { label: "รายงานผล", icon: ArrowUpRight, to: "/reports" },
    { label: "จัดการ Checklist", icon: ClipboardCheck, to: "/admin/checklists" },
    { label: "ผู้ใช้งาน", icon: UsersRound, to: "/admin/users" },
    { label: "ตั้งค่า", icon: Settings, to: "/settings" },
  ],

  inspector: [
    {
      label: "พื้นที่ที่ได้รับมอบหมาย",
      icon: UsersRound,
      to: "/inspector/dashboard",
    },
    { label: "ตรวจสอบพื้นที่", icon: ClipboardCheck, to: "/inspection" },
    { label: "ประวัติของฉัน", icon: Clock3, to: "/history" },
  ],

  executive: [
    {
      label: "Executive Dashboard",
      icon: LayoutDashboard,
      to: "/executive/dashboard",
    },
    { label: "ดูพื้นที่", icon: UsersRound, to: "/areas" },
    { label: "ผลการตรวจสอบ", icon: ClipboardCheck, to: "/history" },
    { label: "รายงานสรุป", icon: ArrowUpRight, to: "/reports" },
  ],
};

const pageTitles = {
  "/admin/dashboard": "Dashboard",
  "/inspector/dashboard": "พื้นที่ที่ได้รับมอบหมาย",
  "/executive/dashboard": "Executive Dashboard",
  "/dashboard": "Dashboard",
  "/areas": "จัดการพื้นที่",
  "/inspection": "ตรวจสอบพื้นที่",
  "/history": "ประวัติการตรวจสอบ",
  "/reports": "รายงานผล",
  "/settings": "ตั้งค่า",
  "/admin/users": "จัดการผู้ใช้งาน",
  "/admin/checklists": "จัดการ Checklist",
  "/profile": "โปรไฟล์ของฉัน",
};

export default function CareCheckDashboard() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [logoutError, setLogoutError] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const {
    areas = [],
    loading: dataLoading,
    error: dataError,
    reload,
  } = useCareCheck();

  const { user, logout } = useAuth();

  const role = user?.role;
  const navigation = navigationByRole[role] ?? [];

  const displayName =
    user?.fullName ||
    user?.name ||
    user?.username ||
    "ผู้ใช้งาน";

  const profileImage = user?.profileImage;

  const pageTitle =
    pageTitles[location.pathname] ?? "CareCheck";

  function submitSearch(event) {
    event.preventDefault();

    navigate(`/areas?q=${encodeURIComponent(search.trim())}`);
    setMenuOpen(false);
  }

  async function handleLogout() {
    setLogoutError("");

    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(
        error.message || "ออกจากระบบไม่สำเร็จ"
      );
    }
  }

  function ProfileAvatar() {
    return (
      <span className="profile-avatar">
        {profileImage ? (
          <img
            src={profileImage}
            alt="รูปโปรไฟล์"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              borderRadius: "50%",
            }}
          />
        ) : (
          displayName.slice(0, 1).toUpperCase()
        )}
      </span>
    );
  }

  return (
    <div className="carecheck-app">
      <ChristmasAtmosphere />

      {menuOpen && (
        <button
          className="sidebar-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-label="ปิดเมนู"
        />
      )}

      <aside
        className={`carecheck-sidebar ${
          menuOpen ? "is-open" : ""
        }`}
      >

        <NavLink
          className="brand"
          to="/"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-mark">
            <ShieldCheck size={23} strokeWidth={2.2} />
          </span>

          <span className="brand-copy">
            <strong>CareCheck</strong>
            <small>AREA INSPECTION</small>
          </span>
          <ChristmasTree className="sidebar-brand-tree" />
        </NavLink>

        <div className="sidebar-label">
          เมนูหลัก
        </div>

        <nav className="sidebar-nav" aria-label="เมนูหลัก">
          {navigation.map(({ label, icon: Icon, to }) => {
            const active = location.pathname === to;

            return (
              <NavLink
                key={to}
                to={to}
                end
                className={`nav-link ${
                  active ? "active" : ""
                }`}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={18} strokeWidth={1.8} />

                <span>{label}</span>

                {to === "/areas" && areas.length > 0 && (
                  <span className="nav-count">
                    {areas.length}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          {role !== "executive" && (
            <div className="help-card">
              <span className="help-icon">
                <ShieldCheck size={17} />
              </span>

              <strong>ดูแลพื้นที่ให้พร้อม</strong>

              <p>
                ตรวจสอบอย่างสม่ำเสมอ
                เพื่อสภาพแวดล้อมที่ดีสำหรับทุกคน
              </p>

              <NavLink
                to="/inspection"
                onClick={() => setMenuOpen(false)}
              >
                เริ่มตรวจสอบ
                <ArrowUpRight size={14} />
              </NavLink>
            </div>
          )}

          <button
            type="button"
            className="profile-card"
            onClick={() => {
              navigate("/profile");
              setMenuOpen(false);
            }}
            style={{
              width: "100%",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <ProfileAvatar />

            <span className="profile-copy">
              <strong>{displayName}</strong>
              <small>
                {ROLE_LABELS[role] || "ผู้ใช้งาน"}
              </small>
            </span>
          </button>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            ออกจากระบบ
          </button>

          {logoutError && (
            <p className="form-error" role="alert">
              {logoutError}
            </p>
          )}

        </div>
      </aside>

      <main className="carecheck-main">

        <header className="topbar">

          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(true)}
            aria-label="เปิดเมนู"
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            <span>CareCheck</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{pageTitle}</strong>
            <ChristmasTree className="topbar-christmas-tree" />
          </div>

          <div className="topbar-actions">

            <form className="search-box" onSubmit={submitSearch}>
              <Search size={17} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                aria-label="ค้นหาพื้นที่"
                placeholder="ค้นหาพื้นที่..."
              />

              <button
                className="search-submit"
                type="submit"
                aria-label="ค้นหา"
              >
                ค้นหา
              </button>
            </form>

            <span className="topbar-divider" />

            <div className="topbar-user">

              <button
                type="button"
                onClick={() => navigate("/profile")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  color: "inherit",
                }}
              >
                <ProfileAvatar />

                <span className="profile-copy">
                  <strong>{displayName}</strong>
                  <small>
                    {ROLE_LABELS[role] || "ผู้ใช้งาน"}
                  </small>
                </span>
              </button>

              <button
                className="topbar-logout"
                type="button"
                onClick={handleLogout}
              >
                ออกจากระบบ
              </button>

            </div>
          </div>
        </header>

        <div
          className={`dashboard-content ${
            location.pathname === "/" ||
            location.pathname === "/dashboard"
              ? ""
              : "management-content"
          }`}
        >

          {dataLoading && (
            <div className="data-status-message">
              กำลังโหลดข้อมูลจาก CareCheck Backend...
            </div>
          )}

          {dataError && (
            <div
              className="data-status-message error"
              role="alert"
            >
              <span>
                โหลดข้อมูลไม่สำเร็จ: {dataError}
              </span>

              <button onClick={reload}>
                ลองอีกครั้ง
              </button>
            </div>
          )}

          <Outlet />

        </div>
      </main>
    </div>
  );
}
