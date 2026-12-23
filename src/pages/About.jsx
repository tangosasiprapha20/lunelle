import { Link } from "react-router-dom";
import { CalendarHeart, Cat, Heart, Leaf, PawPrint } from "lucide-react";
import ShopShell from "../components/ShopShell.jsx";

const promises = [
  {
    icon: Heart,
    title: "ให้แมวสบายใจก่อน",
    body: "ปล่อยให้น้องเป็นฝ่ายเลือกเข้าหา ไม่อุ้ม ไม่ไล่ตาม และไม่รบกวนตอนน้องพัก",
  },
  {
    icon: Leaf,
    title: "บรรยากาศเป็นมิตร",
    body: "พื้นที่อบอุ่นสำหรับจิบเครื่องดื่ม อ่านหนังสือ หรือใช้เวลาช้า ๆ ไปกับเจ้าเหมียว",
  },
  {
    icon: PawPrint,
    title: "มาเล่นอย่างอ่อนโยน",
    body: "ใช้ของเล่นที่ร้านจัดไว้ และทำตามคำแนะนำของพนักงานเพื่อความปลอดภัยของทุกคน",
  },
];

export default function About() {
  return (
    <ShopShell>
      <div className="mx-auto max-w-4xl space-y-12">
        <section className="relative overflow-hidden rounded-[2rem] bg-[#e8eee5] p-7 sm:p-11">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold tracking-wider text-[#527359]">
              <Cat className="h-4 w-4" />
              OUR LITTLE CAT CAFE
            </span>
            <h1 className="font-craft mt-5 text-4xl font-bold text-[#263d32] sm:text-5xl">
              เกี่ยวกับ Meow &amp; chill
            </h1>
            <p className="mt-5 text-base leading-8 text-[#59675b]">
              คาเฟ่เล็ก ๆ สำหรับคนรักแมว ที่อยากมีมุมสบายไว้พักใจ
              จิบเครื่องดื่มแก้วโปรด พร้อมทำความรู้จักเพื่อนขนฟูในจังหวะของตัวเอง
            </p>
            <p className="mt-3 text-base leading-8 text-[#59675b]">
              เราเชื่อว่าช่วงเวลาดี ๆ ไม่ต้องรีบร้อน แค่นั่งชิล
              เคารพพื้นที่ของน้องแมว และปล่อยให้ความน่ารักค่อย ๆ เดินมาหา
            </p>
          </div>
          <span className="pointer-events-none absolute -bottom-8 -right-2 text-[12rem] opacity-20 sm:right-6 sm:text-[15rem]" aria-hidden="true">
            🐈
          </span>
        </section>

        <section>
          <div className="mb-6">
            <p className="text-sm font-bold tracking-widest text-[#d9825b]">OUR WAY OF CHILLING</p>
            <h2 className="font-craft mt-2 text-3xl font-bold text-[#263d32]">ความสุขของคนและแมว</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {promises.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-3xl border border-[#e7e3d8] bg-white p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8eee5] text-[#527359]">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="font-craft mt-5 font-bold text-[#33483a]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#748074]">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-[2rem] border border-[#e7e3d8] bg-white p-7 sm:p-9">
          <h2 className="font-craft text-2xl font-bold text-[#263d32]">เตรียมตัวก่อนมา</h2>
          <ol className="mt-5 space-y-4">
            {[
              "เลือกวันและรอบเวลาที่ต้องการจากหน้าจอง",
              "รอร้านติดต่อกลับเพื่อยืนยันคำขอ",
              "มาถึงตามเวลาที่จอง แล้วทำตามคำแนะนำของพนักงาน",
            ].map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-sm leading-6 text-[#667166]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e8eee5] text-xs font-bold text-[#527359]">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <Link to="/booking" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#d9825b] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#c56f4c]">
            <CalendarHeart className="h-4 w-4" />
            จองเวลาเข้าร้าน
          </Link>
        </section>
      </div>
    </ShopShell>
  );
}
