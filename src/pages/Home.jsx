import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarHeart,
  Coffee,
  Heart,
  Leaf,
  PawPrint,
  Sparkles,
} from "lucide-react";
import ShopShell from "../components/ShopShell.jsx";

const cats = [
  { name: "โมจิ", detail: "ผู้เชี่ยวชาญด้านการงีบ", emoji: "🐈", color: "bg-[#f6e5d6]" },
  { name: "ถุงเงิน", detail: "สายอ้อนประจำร้าน", emoji: "🐈‍⬛", color: "bg-[#e7e9dc]" },
  { name: "ข้าวปั้น", detail: "นักสำรวจขนมแมว", emoji: "🐱", color: "bg-[#f4e8cf]" },
];

const features = [
  { icon: Coffee, title: "กาแฟแก้วโปรด", body: "กาแฟหอม ๆ ชา และขนมโฮมเมด ทำสดด้วยความใส่ใจ" },
  { icon: Heart, title: "พื้นที่ปลอดภัยของน้อง", body: "น้องแมวมีมุมพักผ่อนส่วนตัว และเลือกเข้าหาแขกตามสบาย" },
  { icon: Leaf, title: "พักใจในบรรยากาศสบาย", body: "แวะมานั่งชิล ทำงาน อ่านหนังสือ หรือใช้เวลากับเจ้าเหมียว" },
];

export default function Home() {
  return (
    <ShopShell>
      <div className="space-y-16 md:space-y-24">
        <section className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-[#e8eee5] p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-14">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 text-sm font-bold text-[#55745b]">
              <PawPrint className="h-4 w-4" />
              A little place to purr &amp; pause
            </span>
            <h1 className="font-craft mt-5 text-4xl font-bold leading-tight text-[#263d32] sm:text-5xl lg:text-6xl">
              เติมความสุข
              <br />
              <span className="text-[#d9825b]">ให้วันธรรมดา</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-[#59675b] sm:text-lg">
              จิบเครื่องดื่มแก้วโปรด ท่ามกลางเสียงครางเบา ๆ ของเพื่อนตัวนุ่ม
              ที่ Meow &amp; chill café — มุมพักใจสำหรับทาสแมวทุกคน
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-full bg-[#d9825b] px-6 py-3.5 font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#c56f4c]"
              >
                <CalendarHeart className="h-5 w-5" />
                จองเวลาเล่นกับน้อง
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="rounded-full border border-[#ccd7ca] bg-white/80 px-6 py-3.5 font-bold text-[#3d5943] transition hover:bg-white"
              >
                รู้จักร้านของเรา
              </Link>
            </div>
            <p className="mt-5 text-sm font-medium text-[#718071]">
              <span className="font-bold text-[#3d5943]">เปิดทุกวัน</span> 10:00–20:00 ·
              แนะนำให้จองล่วงหน้า
            </p>
          </div>
          <div className="relative mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center">
            <div className="absolute inset-4 rounded-full bg-[#f7f3e7]" />
            <div className="absolute inset-12 rounded-full border border-dashed border-[#b8c8b3]" />
            <div className="relative flex h-[68%] w-[68%] items-center justify-center rounded-[42%_58%_50%_50%] bg-[#d9825b] text-[clamp(7rem,20vw,12rem)] shadow-[0_24px_50px_rgba(74,83,59,0.18)]">
              🐈
            </div>
            <div className="absolute right-2 top-[18%] flex h-16 w-16 rotate-12 items-center justify-center rounded-2xl bg-white text-[#d9825b] shadow-lg">
              <Heart className="h-8 w-8 fill-current" />
            </div>
            <div className="absolute bottom-[13%] left-0 rounded-2xl bg-white px-4 py-3 shadow-lg">
              <p className="flex items-center gap-2 text-sm font-bold text-[#344b38]">
                <Sparkles className="h-4 w-4 text-[#d9825b]" />
                มานั่งชิลกันนะ
              </p>
              <p className="mt-1 text-xs text-[#7b8377]">น้อง ๆ รอทักทายอยู่</p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold tracking-widest text-[#d9825b]">MEET THE CATS</p>
              <h2 className="font-craft mt-2 text-3xl font-bold text-[#263d32] sm:text-4xl">
                แก๊งขนฟูประจำร้าน
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#748074]">
              แต่ละตัวมีคาแรกเตอร์ไม่เหมือนกัน มาทำความรู้จักและปล่อยให้น้องเป็นฝ่ายเลือกเข้าหาคุณ
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {cats.map((cat) => (
              <article
                key={cat.name}
                className="overflow-hidden rounded-3xl border border-[#e7e3d8] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className={`flex h-48 items-center justify-center text-8xl ${cat.color}`}>
                  <span aria-hidden="true">{cat.emoji}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-craft text-xl font-bold text-[#33483a]">{cat.name}</h3>
                  <p className="mt-1 text-sm text-[#7a8378]">{cat.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-7 text-center">
            <p className="text-sm font-bold tracking-widest text-[#d9825b]">A SOFT PLACE TO LAND</p>
            <h2 className="font-craft mt-2 text-3xl font-bold text-[#263d32] sm:text-4xl">
              วันสบาย ๆ เริ่มต้นที่นี่
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-3xl border border-[#e7e3d8] bg-white p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8eee5] text-[#527359]">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="font-craft mt-5 text-lg font-bold text-[#33483a]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#778076]">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="flex flex-col items-center justify-between gap-6 rounded-[2rem] bg-[#263d32] p-7 text-center text-white sm:flex-row sm:p-10 sm:text-left">
          <div>
            <p className="text-sm font-bold tracking-widest text-[#edb08b]">YOUR CAT NAP AWAITS</p>
            <h2 className="font-craft mt-2 text-2xl font-bold sm:text-3xl">
              พร้อมมาเติมพลังใจหรือยัง?
            </h2>
            <p className="mt-2 text-sm text-[#d1d9cf]">เลือกวันและรอบเวลาที่สะดวก แล้วพบกันนะ</p>
          </div>
          <Link
            to="/booking"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#e59870] px-6 py-3.5 font-bold text-white transition hover:bg-[#f0a27a]"
          >
            <CalendarHeart className="h-5 w-5" />
            จองโต๊ะเลย
          </Link>
        </section>
      </div>
    </ShopShell>
  );
}
