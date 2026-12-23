import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ClipboardList, Clock3, Search, Users } from "lucide-react";
import ShopShell from "../components/ShopShell.jsx";
import { useCafeBookings } from "../context/CafeBookings.jsx";

function formatBookingDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("th-TH", {
    dateStyle: "long",
  });
}

export default function Reservations() {
  const { bookings, cancelBooking } = useCafeBookings();
  const [phone, setPhone] = useState("");
  const [searchedPhone, setSearchedPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const matchingBookings = searchedPhone
    ? bookings.filter((booking) => booking.phone === searchedPhone)
    : [];

  const search = (event) => {
    event.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (!/^\d{9,10}$/.test(digits)) {
      setError("กรุณากรอกเบอร์โทรศัพท์ที่ใช้จองให้ครบ 9–10 หลัก");
      setSearchedPhone("");
      setMessage("");
      return;
    }
    setError("");
    setMessage("");
    setSearchedPhone(digits);
  };

  const cancel = (booking) => {
    if (!window.confirm(`ยืนยันยกเลิกการจอง ${booking.id} หรือไม่?`)) return;
    try {
      const cancelled = cancelBooking(booking.id);
      setMessage(
        cancelled
          ? `ยกเลิกคำขอจอง ${booking.id} แล้ว`
          : "รายการนี้ไม่สามารถยกเลิกได้"
      );
      setError("");
    } catch {
      setError("ยกเลิกการจองไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    }
  };

  return (
    <ShopShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-[2rem] border border-[#e7e3d8] bg-white p-6 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8eee5] text-[#527359]">
              <ClipboardList className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-widest text-[#d9825b]">YOUR VISITS</p>
              <h1 className="font-craft text-2xl font-bold text-[#263d32] sm:text-3xl">ค้นหาการจอง</h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-[#748074]">
            กรอกเบอร์โทรศัพท์เดียวกับที่ใช้ส่งคำขอจอง เพื่อดูสถานะและรายละเอียดของคุณ
          </p>
          <form onSubmit={search} className="mt-5 flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="booking-phone">เบอร์โทรศัพท์ที่ใช้จอง</label>
            <input
              id="booking-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="เบอร์โทรศัพท์ที่ใช้จอง"
              className="min-w-0 flex-1 rounded-full border border-[#dedfd5] bg-[#fbfaf7] px-5 py-3 outline-none focus:border-[#749176] focus:ring-2 focus:ring-[#749176]/15"
            />
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#527359] px-5 py-3 font-bold text-white transition hover:bg-[#3f6047]">
              <Search className="h-4 w-4" />
              ค้นหาการจอง
            </button>
          </form>

          {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff4ef] px-4 py-3 text-sm text-[#a34c31]">{error}</p>}
          {message && <p role="status" className="mt-4 rounded-xl bg-[#e8eee5] px-4 py-3 text-sm text-[#345b41]">{message}</p>}
        </section>

        {searchedPhone && (
          matchingBookings.length ? (
            <ul className="space-y-4">
              {matchingBookings.map((booking) => (
                <li key={booking.id} className="rounded-3xl border border-[#e7e3d8] bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold tracking-wide text-[#8b765d]">{booking.id}</p>
                      <h2 className="font-craft mt-1 text-xl font-bold text-[#33483a]">{booking.name}</h2>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                      booking.status === "cancelled"
                        ? "bg-[#f3e7e4] text-[#9b5544]"
                        : booking.status === "confirmed"
                          ? "bg-[#e2f1e5] text-[#376744]"
                          : "bg-[#fff0df] text-[#a9682c]"
                    }`}>
                      {booking.status === "cancelled"
                        ? "ยกเลิกแล้ว"
                        : booking.status === "confirmed"
                          ? "ยืนยันแล้ว"
                          : "รอร้านยืนยัน"}
                    </span>
                  </div>
                  <div className="mt-5 grid gap-3 rounded-2xl bg-[#f7f5ef] p-4 text-sm text-[#526052] sm:grid-cols-3">
                    <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[#d9825b]" />{formatBookingDate(booking.date)}</p>
                    <p className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-[#d9825b]" />{booking.time}–{booking.endTime}</p>
                    <p className="flex items-center gap-2"><Users className="h-4 w-4 text-[#d9825b]" />{booking.guests} คน</p>
                  </div>
                  {booking.note && (
                    <p className="mt-4 text-sm leading-6 text-[#748074]">
                      <span className="font-semibold text-[#526052]">ข้อความถึงร้าน: </span>
                      {booking.note}
                    </p>
                  )}
                  {booking.status === "pending" && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eeece4] pt-4">
                      <p className="text-xs leading-5 text-[#838a80]">
                        ร้านจะติดต่อกลับเพื่อยืนยันคำขอจอง<br />
                        หากเปลี่ยนใจ สามารถยกเลิกคำขอนี้ได้
                      </p>
                      <button
                        type="button"
                        onClick={() => cancel(booking)}
                        className="rounded-full border border-[#e6c6ba] px-4 py-2 text-sm font-bold text-[#a4563d] transition hover:bg-[#fff4ef]"
                      >
                        ยกเลิกคำขอจอง
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#d9ded5] bg-white px-6 py-10 text-center">
              <p className="text-4xl" aria-hidden="true">🐾</p>
              <p className="mt-3 font-semibold text-[#526052]">ไม่พบการจองสำหรับเบอร์นี้</p>
              <p className="mt-1 text-sm text-[#838a80]">ตรวจสอบเบอร์โทรหรือส่งคำขอจองใหม่ได้เลย</p>
              <Link to="/booking" className="mt-4 inline-flex rounded-full bg-[#d9825b] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#c56f4c]">
                จองเวลาเข้าร้าน
              </Link>
            </div>
          )
        )}

        <p className="text-center text-xs leading-5 text-[#92978c]">
          ข้อมูลการจองในเวอร์ชันนี้จัดเก็บไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น<br className="sm:hidden" />
          หากใช้เครื่องอื่นจะไม่พบประวัติเดิม
        </p>
      </div>
    </ShopShell>
  );
}
