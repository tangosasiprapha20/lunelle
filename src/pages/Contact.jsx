import { Link } from "react-router-dom";
import { CalendarHeart, Clock3, ClipboardList, MapPin } from "lucide-react";
import ShopShell from "../components/ShopShell.jsx";

const openingHours = [
  ["จันทร์ – อาทิตย์", "10:00–20:00"],
  ["รอบเข้าชม", "10:00 · 12:00 · 14:00 · 16:00 · 18:00"],
  ["ระยะเวลาต่อรอบ", "2 ชั่วโมง"],
];

export default function Contact() {
  return (
    <ShopShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-[2rem] bg-[#e8eee5] p-7 sm:p-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#527359]">
            <MapPin className="h-6 w-6" />
          </span>
          <p className="mt-5 text-sm font-bold tracking-widest text-[#d9825b]">COME SAY MEOW</p>
          <h1 className="font-craft mt-2 text-4xl font-bold text-[#263d32]">แวะมาหาเรา</h1>
          <p className="mt-4 max-w-xl leading-7 text-[#59675b]">
            เปิดทุกวัน เวลา 10:00–20:00 แนะนำให้จองล่วงหน้าเพื่อให้เราเตรียมที่นั่ง
            และดูแลจำนวนแขกในแต่ละรอบได้พอดี
          </p>
        </section>

        <section className="rounded-3xl border border-[#e7e3d8] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fff0e7] text-[#d9825b]">
              <Clock3 className="h-5 w-5" />
            </span>
            <h2 className="font-craft text-xl font-bold text-[#33483a]">เวลาให้บริการ</h2>
          </div>
          <dl className="mt-5 divide-y divide-[#eeece4]">
            {openingHours.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:justify-between">
                <dt className="font-semibold text-[#59675b]">{label}</dt>
                <dd className="text-[#748074]">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-3xl border border-[#e7e3d8] bg-white p-6 sm:p-8">
          <h2 className="font-craft text-xl font-bold text-[#33483a]">ติดต่อเรื่องการจอง</h2>
          <p className="mt-2 text-sm leading-6 text-[#748074]">
            ส่งคำขอจองผ่านเว็บไซต์ แล้วค้นหาสถานะได้ด้วยเบอร์โทรศัพท์ที่ใช้จอง
            ข้อมูลในเวอร์ชันนี้บันทึกในเบราว์เซอร์เครื่องที่ใช้เท่านั้น
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/booking" className="inline-flex items-center gap-2 rounded-full bg-[#d9825b] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#c56f4c]">
              <CalendarHeart className="h-4 w-4" />
              ส่งคำขอจอง
            </Link>
            <Link to="/reservations" className="inline-flex items-center gap-2 rounded-full border border-[#d9ded5] px-5 py-3 text-sm font-bold text-[#455b49] transition hover:bg-[#f7f8f4]">
              <ClipboardList className="h-4 w-4" />
              ค้นหาการจอง
            </Link>
          </div>
        </section>
      </div>
    </ShopShell>
  );
}
