import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ImagePlus, Send, X } from "lucide-react";
import { SYMPTOMS } from "../data/constants.js";
import { analyzeFault } from "../data/analysis.js";
import AnalysisPanel from "../components/AnalysisPanel.jsx";
import { useApp } from "../context/AppStore.jsx";
import { readImages } from "../lib/export.js";

const emptyForm = (user) => ({
  reporterName: user?.name || "",
  position: user?.position || "",
  department: user?.department || "",
  phone: user?.phone || "",
  reportedAt: toLocalInput(new Date()),
  category: "",
  deviceType: "",
  brand: "",
  model: "",
  serial: "",
  location: "",
  symptoms: [],
  symptomDetail: "",
  notes: "",
});

function toLocalInput(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function NewRequest() {
  const { createJob, user, master } = useApp();
  const [form, setForm] = useState(() => emptyForm(user));
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const field = (name) => (event) => {
    const value = event.target.value;
    const next = { ...form, [name]: value };
    setForm(next);
    if (next.symptoms.length) {
      setAnalysis(
        analyzeFault({
          symptoms: next.symptoms,
          deviceType: next.deviceType,
          department: next.department,
          symptomDetail: next.symptomDetail,
        })
      );
    }
  };

  const toggleSymptom = (symptom) => {
    const has = form.symptoms.includes(symptom);
    const next = {
      ...form,
      symptoms: has
        ? form.symptoms.filter((s) => s !== symptom)
        : [...form.symptoms, symptom],
    };
    setForm(next);
    if (next.symptoms.length) {
      setAnalysis(
        analyzeFault({
          symptoms: next.symptoms,
          deviceType: next.deviceType,
          department: next.department,
          symptomDetail: next.symptomDetail,
        })
      );
    } else {
      setAnalysis(null);
    }
  };

  const onPickImages = async (event) => {
    setError("");
    try {
      const next = await readImages(event.target.files);
      setImages((prev) => [...prev, ...next].slice(0, 4));
    } catch (err) {
      setError(err.message || "แนบรูปไม่สำเร็จ");
    }
    event.target.value = "";
  };

  const canSubmit = useMemo(() => {
    return (
      form.reporterName.trim() &&
      form.position.trim() &&
      form.department &&
      form.phone.trim() &&
      form.reportedAt &&
      form.category &&
      form.deviceType &&
      form.location.trim() &&
      form.symptoms.length > 0
    );
  }, [form]);

  const submit = (event) => {
    event.preventDefault();
    setError("");
    if (!canSubmit) {
      setError("กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบ");
      return;
    }
    setSubmitting(true);
    const created = createJob({
      reporterName: form.reporterName.trim(),
      position: form.position.trim(),
      department: form.department,
      phone: form.phone.trim(),
      reportedAt: new Date(form.reportedAt).toISOString(),
      category: form.category,
      deviceType: form.deviceType,
      brand: form.brand.trim(),
      model: form.model.trim(),
      serial: form.serial.trim(),
      location: form.location.trim(),
      symptoms: form.symptoms,
      symptomDetail: form.symptomDetail.trim(),
      notes: form.notes.trim(),
      images,
      analysis:
        analysis ||
        analyzeFault({
          symptoms: form.symptoms,
          deviceType: form.deviceType,
          department: form.department,
          symptomDetail: form.symptomDetail,
        }),
    });
    setTicket(created.id);
    setForm(emptyForm(user));
    setImages([]);
    setAnalysis(null);
    setSubmitting(false);
  };

  if (ticket) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">แจ้งซ่อมสำเร็จ</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          กรุณาเก็บหมายเลขงานซ่อมไว้สำหรับติดตามสถานะ
        </p>
        <p className="mt-5 rounded-xl bg-[#e8f4f6] px-4 py-3 font-mono text-xl font-bold tracking-wide text-[#0a3d4c]">
          {ticket}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setTicket(null)}
            className="rounded-xl bg-[#0f5f73] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0a3d4c]"
          >
            แจ้งซ่อมอีกครั้ง
          </button>
          <Link
            to="/track"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            ติดตามสถานะ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#0f5f73]">แบบฟอร์มแจ้งซ่อม</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
          แจ้งซ่อมอุปกรณ์
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          กรอกข้อมูลให้ครบถ้วน เพื่อให้ช่างซ่อมติดต่อและดำเนินการได้รวดเร็ว
        </p>
      </div>

      <Section title="ข้อมูลผู้แจ้ง">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="ชื่อผู้แจ้ง" required>
            <input
              value={form.reporterName}
              onChange={field("reporterName")}
              className={inputClass}
              placeholder="ชื่อ-นามสกุล"
            />
          </Field>
          <Field label="ตำแหน่ง" required>
            <input
              value={form.position}
              onChange={field("position")}
              className={inputClass}
              placeholder="เช่น พยาบาลวิชาชีพ"
            />
          </Field>
          <Field label="หน่วยงาน / แผนก" required>
            <select
              value={form.department}
              onChange={field("department")}
              className={inputClass}
            >
              <option value="">เลือกหน่วยงาน</option>
              {master.departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="เบอร์โทรศัพท์" required>
            <input
              value={form.phone}
              onChange={field("phone")}
              className={inputClass}
              placeholder="เช่น 081-234-5678"
            />
          </Field>
          <Field label="วันที่และเวลาที่แจ้ง" required>
            <input
              type="datetime-local"
              value={form.reportedAt}
              onChange={field("reportedAt")}
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <Section title="หมวดงานที่ติดต่อเข้ามา">
        <Field label="หมวดงาน" required>
          <select
            value={form.category}
            onChange={field("category")}
            className={inputClass}
          >
            <option value="">เลือกหมวดงาน</option>
            {master.categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
      </Section>

      <Section title="อุปกรณ์ที่แจ้งซ่อม">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="ประเภทอุปกรณ์" required>
            <select
              value={form.deviceType}
              onChange={field("deviceType")}
              className={inputClass}
            >
              <option value="">เลือกประเภทอุปกรณ์</option>
              {master.deviceTypes.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="ยี่ห้อ">
            <input
              value={form.brand}
              onChange={field("brand")}
              className={inputClass}
              placeholder="เช่น HP, Dell, Cisco"
            />
          </Field>
          <Field label="รุ่น">
            <input
              value={form.model}
              onChange={field("model")}
              className={inputClass}
              placeholder="รุ่นอุปกรณ์"
            />
          </Field>
          <Field label="Serial Number / รหัสครุภัณฑ์">
            <input
              value={form.serial}
              onChange={field("serial")}
              className={inputClass}
              placeholder="เช่น IT-WARD-0142"
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="สถานที่ตั้งอุปกรณ์" required>
              <input
                value={form.location}
                onChange={field("location")}
                className={inputClass}
                placeholder="เช่น หอผู้ป่วยอายุรกรรม ชั้น 3 จุดพยาบาล"
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section title="อาการเสีย / สาเหตุที่แจ้ง">
        <p className="mb-3 text-sm text-slate-500">เลือกได้มากกว่า 1 รายการ *</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SYMPTOMS.map((s) => {
            const checked = form.symptoms.includes(s);
            return (
              <label
                key={s}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${
                  checked
                    ? "border-[#0f5f73] bg-[#e8f4f6] text-[#0a3d4c]"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSymptom(s)}
                  className="accent-[#0f5f73]"
                />
                {s}
              </label>
            );
          })}
        </div>
        <div className="mt-4">
          <Field label="รายละเอียดอาการเสีย">
            <textarea
              value={form.symptomDetail}
              onChange={field("symptomDetail")}
              rows={3}
              className={inputClass}
              placeholder="อธิบายอาการเพิ่มเติม เช่น เกิดเมื่อใด ใช้งานโปรแกรมใดอยู่"
            />
          </Field>
        </div>
      </Section>

      {analysis && form.symptoms.length > 0 && (
        <AnalysisPanel analysis={analysis} editable onChange={setAnalysis} />
      )}

      <Section title="หมายเหตุ">
        <textarea
          value={form.notes}
          onChange={field("notes")}
          rows={6}
          className={inputClass}
          placeholder="เครื่องเปิดไม่ติดตั้งแต่ช่วงเช้า ทดลองเปลี่ยนสายไฟแล้ว แต่อุปกรณ์ยังไม่ทำงาน"
        />
      </Section>

      <Section title="รูปภาพประกอบ">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600 hover:bg-slate-100">
          <ImagePlus className="mb-2 h-6 w-6 text-[#0f5f73]" />
          แนบรูปภาพอุปกรณ์หรืออาการเสีย (สูงสุด 4 รูป, ไม่เกิน 2 MB ต่อไฟล์)
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={onPickImages}
          />
        </label>
        {images.length > 0 && (
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {images.map((img, index) => (
              <li key={`${img.name}-${index}`} className="relative overflow-hidden rounded-xl border border-slate-200">
                <img src={img.dataUrl} alt={img.name} className="h-28 w-full object-cover" />
                <button
                  type="button"
                  onClick={() =>
                    setImages((prev) => prev.filter((_, i) => i !== index))
                  }
                  className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-slate-700"
                  aria-label="ลบรูป"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0f5f73] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0a3d4c] disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          ส่งแจ้งซ่อม
        </button>
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400";

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="text-rose-600"> *</span> : null}
      </span>
      {children}
    </label>
  );
}
