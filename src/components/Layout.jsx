import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  ClipboardPlus,
  Database,
  FolderOpen,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  Stethoscope,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { APP_NAME } from "../data/constants.js";
import { NAV_ITEMS, ROLES } from "../data/roles.js";
import { formatDateTime } from "../lib/format.js";
import { useApp } from "../context/AppStore.jsx";

const ICONS = {
  LayoutDashboard,
  ClipboardPlus,
  ListChecks,
  Wrench,
  FolderOpen,
  Stethoscope,
  BarChart3,
  Database,
  Users,
  Settings,
};

export default function Layout() {
  const { user, master, unread, notifications, markRead, markAllRead, logout } =
    useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const [profile, setProfile] = useState(false);

  if (!user) return null;

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  const goJob = (n) => {
    markRead(n.id);
    setBell(false);
    if (n.jobId) navigate(`/jobs/${n.jobId}`);
  };

  return (
    <div className="min-h-screen bg-[#f4f8fb] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white md:flex md:flex-col">
        <div className="border-b border-slate-100 px-5 py-5">
          <p className="text-xs font-semibold tracking-wide text-[#1d4ed8]">
            {master.hospitalName}
          </p>
          <p className="mt-1 text-sm font-bold leading-snug text-slate-900">
            {APP_NAME}
          </p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-[#e8f1ff] text-[#1d4ed8]"
                      : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setOpen(false)}
            aria-label="ปิดเมนู"
          />
          <aside className="relative h-full w-72 bg-white p-3">
            <div className="mb-4 flex items-center justify-between px-2">
              <p className="font-semibold">เมนู</p>
              <button onClick={() => setOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {items.map((item) => {
              const Icon = ICONS[item.icon];
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </aside>
        </div>
      )}

      <div className="md:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
          <button
            className="rounded-lg border border-slate-200 p-2 md:hidden"
            onClick={() => setOpen(true)}
            aria-label="เปิดเมนู"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {APP_NAME}
            </p>
            <p className="truncate text-xs text-slate-500">
              {master.hospitalName}
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setBell((v) => !v);
                setProfile(false);
              }}
              className="relative rounded-xl border border-slate-200 p-2 text-slate-600"
              aria-label="การแจ้งเตือน"
            >
              <Bell className="h-5 w-5" />
              {unread.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unread.length}
                </span>
              )}
            </button>
            {bell && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
                <div className="flex items-center justify-between border-b px-3 py-2">
                  <p className="text-sm font-semibold">การแจ้งเตือน</p>
                  <button
                    className="text-xs text-[#1d4ed8]"
                    onClick={markAllRead}
                  >
                    อ่านทั้งหมด
                  </button>
                </div>
                <ul className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 && (
                    <li className="px-3 py-6 text-center text-sm text-slate-500">
                      ไม่มีการแจ้งเตือน
                    </li>
                  )}
                  {notifications.slice(0, 12).map((n) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => goJob(n)}
                        className={`block w-full px-3 py-2.5 text-left text-sm hover:bg-slate-50 ${
                          n.readBy.includes(user.id) ? "text-slate-500" : "bg-sky-50/70"
                        }`}
                      >
                        <p className="font-medium text-slate-800">🔔 {n.title}</p>
                        <p className="text-xs text-slate-500">{n.message}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatDateTime(n.at)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfile((v) => !v);
                setBell(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-1.5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1d4ed8] text-white">
                <UserRound className="h-4 w-4" />
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-semibold leading-tight">
                  {user.name}
                </span>
                <span className="block text-[11px] text-slate-500">
                  {ROLES[user.role]?.label}
                </span>
              </span>
            </button>
            {profile && (
              <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
                <button
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                  onClick={() => {
                    setProfile(false);
                    navigate("/profile");
                  }}
                >
                  Profile
                </button>
                <button
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50"
                  onClick={logout}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
