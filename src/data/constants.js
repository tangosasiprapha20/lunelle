export const HOSPITAL_NAME = "โรงพยาบาลศูนย์สุขภาพ";
export const APP_NAME = "ระบบแจ้งซ่อมและติดตามสถานะ";

export const CATEGORIES = [
  "งานซ่อมคอมพิวเตอร์",
  "งานซ่อมเครื่องพิมพ์",
  "งานซ่อมระบบเครือข่าย",
  "งานซ่อมอุปกรณ์ทางการแพทย์",
  "งานระบบสารสนเทศ",
  "งานไฟฟ้า",
  "งานอื่น ๆ",
];

export const DEVICE_TYPES = [
  "คอมพิวเตอร์",
  "Notebook",
  "เครื่องพิมพ์",
  "เครื่องสแกน",
  "จอ Monitor",
  "UPS",
  "เครื่องอ่านบัตร",
  "อุปกรณ์ Network",
  "อุปกรณ์ทางการแพทย์",
  "อื่น ๆ",
];

export const SYMPTOMS = [
  "เปิดไม่ติด",
  "เปิดติดแต่ใช้งานไม่ได้",
  "เครื่องค้าง",
  "เครื่องช้า",
  "จอไม่แสดงผล",
  "พิมพ์งานไม่ได้",
  "กระดาษติด",
  "เชื่อมต่อ Network ไม่ได้",
  "Internet ใช้งานไม่ได้",
  "โปรแกรมมีปัญหา",
  "อุปกรณ์ชำรุด",
  "อื่น ๆ",
];

export const DEPARTMENTS = [
  "หอผู้ป่วยอายุรกรรม",
  "หอผู้ป่วยศัลยกรรม",
  "ห้องฉุกเฉิน",
  "ห้องผ่าตัด",
  "ห้องปฏิบัติการ",
  "เภสัชกรรม",
  "งานเวชระเบียน",
  "งานสารสนเทศ",
  "งานการเงินและบัญชี",
  "งานการพยาบาล",
  "งานโภชนาการ",
  "งานซ่อมบำรุง",
];

export const TECHNICIANS = [
  "นายสมชาย ใจดี",
  "นางสาวพิมพ์ชนก วงศ์ซ่อม",
  "นายอนุชา เครือข่าย",
  "นายวิโรจน์ ซ่อมบำรุง",
  "นางสาวกัญญา ไอที",
];

export const URGENCY = {
  low: {
    key: "low",
    label: "ต่ำ",
    color: "#64748b",
    bg: "bg-slate-100",
    text: "text-slate-700",
  },
  medium: {
    key: "medium",
    label: "ปานกลาง",
    color: "#ca8a04",
    bg: "bg-yellow-50",
    text: "text-yellow-800",
  },
  high: {
    key: "high",
    label: "สูง",
    color: "#ea580c",
    bg: "bg-orange-50",
    text: "text-orange-800",
  },
  critical: {
    key: "critical",
    label: "วิกฤต",
    color: "#e11d48",
    bg: "bg-rose-50",
    text: "text-rose-800",
  },
};

export const URGENCY_ORDER = ["low", "medium", "high", "critical"];

export const STATUSES = {
  reported: {
    key: "reported",
    label: "แจ้งซ่อม",
    short: "แจ้งซ่อม",
    color: "#0369a1",
    bg: "bg-sky-50",
    text: "text-sky-800",
  },
  waiting_tech: {
    key: "waiting_tech",
    label: "รอช่างรับงาน",
    short: "รอรับงาน",
    color: "#0284c7",
    bg: "bg-sky-50",
    text: "text-sky-900",
  },
  accepted: {
    key: "accepted",
    label: "ช่างรับงาน",
    short: "รับงานแล้ว",
    color: "#1d4ed8",
    bg: "bg-blue-50",
    text: "text-blue-800",
  },
  in_progress: {
    key: "in_progress",
    label: "กำลังดำเนินการ",
    short: "กำลังซ่อม",
    color: "#c2410c",
    bg: "bg-orange-50",
    text: "text-orange-800",
  },
  waiting_parts: {
    key: "waiting_parts",
    label: "รออะไหล่",
    short: "รออะไหล่",
    color: "#a16207",
    bg: "bg-amber-50",
    text: "text-amber-900",
  },
  done: {
    key: "done",
    label: "ดำเนินการเสร็จสิ้น",
    short: "ซ่อมเสร็จ",
    color: "#0f766e",
    bg: "bg-teal-50",
    text: "text-teal-800",
  },
  pending_confirm: {
    key: "pending_confirm",
    label: "รอผู้แจ้งยืนยัน",
    short: "รอยืนยัน",
    color: "#7c3aed",
    bg: "bg-violet-50",
    text: "text-violet-800",
  },
  closed: {
    key: "closed",
    label: "ปิดงาน",
    short: "ปิดงาน",
    color: "#047857",
    bg: "bg-emerald-50",
    text: "text-emerald-800",
  },
  cancelled: {
    key: "cancelled",
    label: "ยกเลิก",
    short: "ยกเลิก",
    color: "#be123c",
    bg: "bg-rose-50",
    text: "text-rose-800",
  },
};

/** สถานะปัจจุบันที่ใช้กรอง/นับ (ไม่นับ reported เพราะระบบย้ายไปรอช่างทันที) */
export const STATUS_ORDER = [
  "waiting_tech",
  "accepted",
  "in_progress",
  "waiting_parts",
  "done",
  "pending_confirm",
  "closed",
  "cancelled",
];

export const WORKFLOW_STEPS = [
  "reported",
  "waiting_tech",
  "accepted",
  "in_progress",
  "waiting_parts",
  "done",
  "pending_confirm",
  "closed",
];

export function nextStatuses(current) {
  switch (current) {
    case "reported":
    case "waiting_tech":
      return ["accepted", "cancelled"];
    case "accepted":
      return ["in_progress", "cancelled"];
    case "in_progress":
      return ["waiting_parts", "done", "cancelled"];
    case "waiting_parts":
      return ["in_progress", "done", "cancelled"];
    case "done":
      return ["pending_confirm"];
    case "pending_confirm":
      return ["closed", "in_progress"];
    default:
      return [];
  }
}

export const ACTION_LABEL = {
  accepted: "รับงานซ่อม",
  in_progress: "เริ่มดำเนินการ",
  waiting_parts: "บันทึกรออะไหล่",
  done: "บันทึกซ่อมเสร็จ",
  pending_confirm: "ส่งให้ผู้แจ้งยืนยัน",
  closed: "ปิดงาน",
  cancelled: "ยกเลิกงาน",
};
