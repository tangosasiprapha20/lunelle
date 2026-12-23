import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarHeart, CheckCircle2, Clock3, PawPrint, Users } from "lucide-react";
import ShopShell from "../components/ShopShell.jsx";
import {
  BOOKING_SLOTS,
  MAX_GUESTS_PER_SLOT,
  useCafeBookings,
} from "../context/CafeBookings.jsx";

function localDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getGuestsInSlot(bookings, date, time) {
  return bookings
    .filter(
      (booking) =>
        booking.status !== "cancelled" &&
        booking.date === date &&
        booking.time === time
    )
    .reduce((total, booking) => total + Number(booking.guests || 0), 0);
}

function slotHasPassed(date, time) {
  const today = localDateValue(new Date());
  if (date !== today) return false;
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
  return time <= currentTime;
}

export default function Booking() {
  const { bookings, createBooking } = useCafeBookings();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    date: localDateValue(new Date()),
    time: "",
    guests: "2",
    note: "",
  });
  const [error, setError] = useState("");
  const [createdBooking, setCreatedBooking] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedSlot = useMemo(
    () => BOOKING_SLOTS.find((slot) => slot.start === form.time),
    [form.time]
  );
  const usedGuests = selectedSlot
    ? getGuestsInSlot(bookings, form.date, selectedSlot.start)
    : 0;
  const remainingGuests = MAX_GUESTS_PER_SLOT - usedGuests;

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError("");
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");

    const phoneDigits = form.phone.replace(/\D/g, "");
    if (!form.name.trim() || !/^\d{9,10}$/.test(phoneDigits)) {
      setError("กรุณากรอกชื่อและเบอร์โทรศัพท์ให้ถูกต้อง (9–10 หลัก)");
      return;
    }
    if (!form.date || !form.time || !selectedSlot) {
      setError("กรุณาเลือกวันที่และรอบเวลาที่ต้องการ");
      return;
    }
    if (form.date < localDateValue(new Date()) || slotHasPassed(form.date, form.time)) {
      setError("รอบเวลาที่เลือกผ่านไปแล้ว กรุณาเลือกวันหรือเวลาใหม่");
      return;
    }

    const guestCount = Number(form.guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > remainingGuests) {
      setError("จำนวนที่นั่งในรอบนี้ไม่เพียงพอ กรุณาเลือกจำนวนคนหรือรอบเวลาใหม่");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = createBooking({
        name: form.name.trim(),
        phone: phoneDigits,
        date: form.date,
        time: form.time,
        endTime: selectedSlot.end,
        guests: guestCount,
        note: form.note.trim(),
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setCreatedBooking(result.booking);
      setForm((current) => ({ ...current, name: "", phone: "", note: "" }));
    } catch {
      setError("บันทึกการจองไม่สำเร็จ กรุณาตรวจสอบพื้นที่จัดเก็บในอุปกรณ์แล้วลองใหม่");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdBooking) {
    return (
      <ShopShell>
        <section className="mx-auto max-w-xl rounded-[2rem] border border-[#e7e3d8] bg-white p-7 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e8eee5] text-[#527359]">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <p className="mt-5 text-sm font-bold tracking-widest text-[#d9825b]">REQUEST RECEIVED</p>
          <h1 className="font-craft mt-2 text-3xl font-bold text-[#263d32]">ส่งคำขอจองแล้ว!</h1>
          <p className="mt-3 leading-7 text-[#697469]">
            ร้านจะติดต่อกลับเพื่อยืนยันการจองนะคะ
          </p>
          <div className="mt-6 rounded-2xl bg-[#f7f5ef] p-5 text-left">
            <p className="text-xs font-semibold text-[#858c80]">หมายเลขการจอง</p>
            <p className="mt-1 font-mono text-lg font-bold text-[#33483a]">{createdBooking.id}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <p><span className="text-[#858c80]">วันที่ </span>{new Date(`${createdBooking.date}T00:00:00`).toLocaleDateString("th-TH", { dateStyle: "long" })}</p>
              <p><span className="text-[#858c80]">เวลา </span>{createdBooking.time}–{createdBooking.endTime}</p>
              <p><span className="text-[#858c80]">จำนวน </span>{createdBooking.guests} คน</p>
              <p><span className="text-[#858c80]">สถานะ </span>รอร้านยืนยัน</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/reservations" className="rounded-full bg-[#d9825b] px-5 py-3 text-sm font-bold text-white hover:bg-[#c56f4c]">
              ดูการจองของฉัน
            </Link>
            <Link to="/home" className="rounded-full border border-[#d9ded5] px-5 py-3 text-sm font-bold text-[#455b49] hover:bg-[#f7f8f4]">
              กลับหน้าแรก
            </Link>
          </div>
        </section>
      </ShopShell>
    );
  }

  return (
    <ShopShell>
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_0.62fr]">
        <section className="rounded-[2rem] border border-[#e7e3d8] bg-white p-6 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8eee5] text-[#527359]">
              <CalendarHeart className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-widest text-[#d9825b]">BOOK YOUR VISIT</p>
              <h1 className="font-craft text-2xl font-bold text-[#263d32] sm:text-3xl">จองเวลาแวะมาหาน้อง</h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-[#748074]">
            เลือกวันและรอบเวลาที่สะดวก ใช้เวลา 2 ชั่วโมงต่อรอบ รับได้ไม่เกิน 10 คนต่อรอบ
          </p>

          <form onSubmit={submit} className="mt-7 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-[#465548]">
                ชื่อผู้จอง <span className="text-[#d9825b]">*</span>
                <input
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={update("name")}
                  className="mt-2 w-full rounded-xl border border-[#dedfd5] bg-[#fbfaf7] px-3.5 py-3 font-normal outline-none transition focus:border-[#749176] focus:ring-2 focus:ring-[#749176]/15"
                  placeholder="ชื่อ-นามสกุล"
                />
              </label>
              <label className="block text-sm font-semibold text-[#465548]">
                เบอร์โทรศัพท์ <span className="text-[#d9825b]">*</span>
                <input
                  required
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={update("phone")}
                  className="mt-2 w-full rounded-xl border border-[#dedfd5] bg-[#fbfaf7] px-3.5 py-3 font-normal outline-none transition focus:border-[#749176] focus:ring-2 focus:ring-[#749176]/15"
                  placeholder="08X-XXX-XXXX"
                />
              </label>
            </div>

            <label className="block text-sm font-semibold text-[#465548]">
              วันที่เข้าร้าน <span className="text-[#d9825b]">*</span>
              <input
                required
                type="date"
                min={localDateValue(new Date())}
                value={form.date}
                onChange={(event) => {
                  setForm((current) => ({
                    ...current,
                    date: event.target.value,
                    time: "",
                    guests: "2",
                  }));
                  setError("");
                }}
                className="mt-2 w-full rounded-xl border border-[#dedfd5] bg-[#fbfaf7] px-3.5 py-3 font-normal outline-none transition focus:border-[#749176] focus:ring-2 focus:ring-[#749176]/15"
              />
            </label>

            <fieldset>
              <legend className="text-sm font-semibold text-[#465548]">
                เลือกรอบเวลา <span className="text-[#d9825b]">*</span>
              </legend>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {BOOKING_SLOTS.map((slot) => {
                  const reserved = getGuestsInSlot(bookings, form.date, slot.start);
                  const available = MAX_GUESTS_PER_SLOT - reserved;
                  const disabled = available <= 0 || slotHasPassed(form.date, slot.start);
                  const selected = form.time === slot.start;
                  return (
                    <button
                      key={slot.start}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setForm((current) => ({
                          ...current,
                          time: slot.start,
                          guests: String(Math.min(Number(current.guests), Math.max(available, 1))),
                        }));
                        setError("");
                      }}
                      className={`rounded-xl border px-3 py-3 text-left transition ${
                        disabled
                          ? "cursor-not-allowed border-[#ecebe5] bg-[#f5f4ef] text-[#b0b3aa]"
                          : selected
                            ? "border-[#55745b] bg-[#e8eee5] text-[#345b41] ring-2 ring-[#55745b]/15"
                            : "border-[#e1e2d9] bg-[#fbfaf7] text-[#4c5b4e] hover:border-[#94ad93]"
                      }`}
                    >
                      <span className="block text-sm font-bold">{slot.start}–{slot.end}</span>
                      <span className="mt-1 block text-xs">{disabled ? "เต็ม / ผ่านแล้ว" : `เหลือ ${available} ที่`}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="block text-sm font-semibold text-[#465548]">
              จำนวนผู้เข้าร่วม
              <select
                value={form.guests}
                onChange={update("guests")}
                disabled={!form.time}
                className="mt-2 w-full rounded-xl border border-[#dedfd5] bg-[#fbfaf7] px-3.5 py-3 font-normal outline-none transition focus:border-[#749176] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {Array.from({ length: Math.max(remainingGuests, 1) }, (_, index) => index + 1).map((count) => (
                  <option key={count} value={count}>{count} คน</option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-semibold text-[#465548]">
              ฝากข้อความถึงร้าน (ไม่บังคับ)
              <textarea
                rows={3}
                value={form.note}
                onChange={update("note")}
                className="mt-2 w-full resize-y rounded-xl border border-[#dedfd5] bg-[#fbfaf7] px-3.5 py-3 font-normal outline-none transition focus:border-[#749176] focus:ring-2 focus:ring-[#749176]/15"
                placeholder="เช่น มีเด็กเล็กมาด้วย หรือมีคำถามเพิ่มเติม"
              />
            </label>

            {error && (
              <p role="alert" className="rounded-xl border border-[#f1c8b7] bg-[#fff4ef] px-4 py-3 text-sm text-[#a34c31]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#d9825b] px-6 py-3.5 font-bold text-white transition hover:bg-[#c56f4c] disabled:cursor-wait disabled:opacity-60"
            >
              <CalendarHeart className="h-5 w-5" />
              {isSubmitting ? "กำลังบันทึก..." : "ส่งคำขอจอง"}
            </button>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-[2rem] bg-[#263d32] p-6 text-white sm:p-7">
            <PawPrint className="h-7 w-7 text-[#edb08b]" />
            <h2 className="font-craft mt-4 text-xl font-bold">ก่อนมาเจอน้อง ๆ</h2>
            <ul className="mt-4 space-y-4 text-sm leading-6 text-[#d6dfd4]">
              <li className="flex gap-3"><Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-[#edb08b]" /><span>เปิดทุกวัน 10:00–20:00 รอบละ 2 ชั่วโมง</span></li>
              <li className="flex gap-3"><Users className="mt-0.5 h-5 w-5 shrink-0 text-[#edb08b]" /><span>จำกัด 10 คนต่อรอบ เพื่อให้น้องแมวไม่เครียด</span></li>
              <li className="flex gap-3"><CalendarHeart className="mt-0.5 h-5 w-5 shrink-0 text-[#edb08b]" /><span>การจองเป็นคำขอ รอร้านติดต่อกลับเพื่อยืนยัน</span></li>
            </ul>
          </div>
          <div className="rounded-3xl border border-[#e7e3d8] bg-white p-5">
            <h2 className="font-craft font-bold text-[#33483a]">ส่งคำขอไว้แล้ว?</h2>
            <p className="mt-2 text-sm leading-6 text-[#748074]">
              ตรวจสอบรายละเอียดหรือยกเลิกคำขอที่ยังรอการยืนยันได้ที่นี่
            </p>
            <Link to="/reservations" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#527359] hover:text-[#d9825b]">
              ดูการจองของฉัน <span aria-hidden="true">→</span>
            </Link>
          </div>
        </aside>
      </div>
    </ShopShell>
  );
}
