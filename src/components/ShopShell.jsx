import { Link, useLocation } from "react-router-dom";
import {
  CalendarDays,
  CalendarHeart,
  Cat,
  ClipboardList,
  MapPin,
} from "lucide-react";

const nav = [
  { to: "/home", label: "หน้าแรก", icon: Cat },
  { to: "/booking", label: "จองโต๊ะ", icon: CalendarHeart },
  { to: "/reservations", label: "การจองของฉัน", icon: ClipboardList },
  { to: "/about", label: "เกี่ยวกับร้าน", icon: CalendarDays },
  { to: "/contact", label: "ติดต่อ", icon: MapPin },
];

export default function ShopShell({ children }) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-[#26342d]">
      <div className="bg-[#263d32] px-4 py-2 text-center text-xs font-medium tracking-wide text-[#f4eddd] sm:text-sm">
        เปิดทุกวัน 10:00–20:00 <span className="mx-2 text-[#d9a77d]">·</span>
        จองเวลาเล่นกับน้องเหมียวได้เลย
      </div>
      <header className="sticky top-0 z-30 border-b border-[#e8e4d8] bg-[#fbfaf6]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <Link to="/home" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e6eee5] text-[#476c53]">
              <Cat className="h-6 w-6" strokeWidth={1.8} />
            </span>
            <span>
              <span className="block font-craft text-base font-bold leading-tight text-[#263d32] sm:text-lg">
                Meow &amp; chill
              </span>
              <span className="block text-[11px] font-semibold tracking-[0.18em] text-[#8b765d]">
                C A F É
              </span>
            </span>
          </Link>

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="เมนูหลัก"
          >
            {nav.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  pathname === to
                    ? "bg-[#e6eee5] text-[#345b41]"
                    : "text-[#58645a] hover:bg-[#f0eee6] hover:text-[#263d32]"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <Link
            to="/booking"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#d9825b] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#c56f4c]"
          >
            <CalendarHeart className="h-4 w-4" />
            <span className="hidden sm:inline">จองเลย</span>
          </Link>
        </div>
        <nav
          className="flex gap-1 overflow-x-auto border-t border-[#eeeae0] px-3 py-2 lg:hidden"
          aria-label="เมนูหลัก"
        >
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              aria-current={pathname === to ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                pathname === to
                  ? "bg-[#e6eee5] text-[#345b41]"
                  : "text-[#58645a] hover:bg-[#f0eee6]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-14 pt-7 md:px-8 md:pt-10">
        {children}
      </main>
      <footer className="border-t border-[#e8e4d8] bg-[#f1efe7]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-[#667166] sm:flex-row sm:items-center sm:justify-between md:px-8">
          <p>Meow &amp; chill café — พักใจไปกับเพื่อนขนฟู</p>
          <p className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#d9825b]" />
            เปิดทุกวัน 10:00–20:00
          </p>
        </div>
      </footer>
    </div>
  );
}
