import { SYMPTOMS } from "./constants.js";

const JOBS_KEY = "hospital.repair.jobs";
const SEQ_KEY = "hospital.repair.seq";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function formatTicketId(year, seq) {
  return `REP-${year}-${String(seq).padStart(5, "0")}`;
}

function seedJobs() {
  const year = 2026;
  const samples = [
    {
      reporterName: "นางสาวกมลวรรณ จันทร์เพ็ญ",
      position: "พยาบาลวิชาชีพ",
      department: "หอผู้ป่วยอายุรกรรม",
      phone: "081-234-1101",
      category: "งานซ่อมคอมพิวเตอร์",
      deviceType: "คอมพิวเตอร์",
      brand: "HP",
      model: "EliteDesk 800",
      serial: "IT-WARD-0142",
      location: "หอผู้ป่วยอายุรกรรม ชั้น 3 จุดพยาบาล",
      symptoms: ["เครื่องช้า", "โปรแกรมมีปัญหา"],
      symptomDetail: "เปิด HIS แล้วค้างบ่อย ใช้เวลานานกว่าจะพิมพ์ใบสั่งยา",
      notes: "เกิดช่วงเวรเช้าเป็นหลัก",
      status: "in_progress",
      daysAgo: 2,
    },
    {
      reporterName: "นายธนากร ศรีสุข",
      position: "เจ้าหน้าที่เวชระเบียน",
      department: "งานเวชระเบียน",
      phone: "082-441-2203",
      category: "งานซ่อมเครื่องพิมพ์",
      deviceType: "เครื่องพิมพ์",
      brand: "Brother",
      model: "HL-L2360",
      serial: "PRN-MR-008",
      location: "งานเวชระเบียน ชั้น 1",
      symptoms: ["พิมพ์งานไม่ได้", "กระดาษติด"],
      symptomDetail: "กระดาษติดซ้ำ ๆ และไฟ error สีแดง",
      notes: "",
      status: "waiting_parts",
      daysAgo: 4,
    },
    {
      reporterName: "พญ.สุนิสา วงศ์ดี",
      position: "แพทย์",
      department: "ห้องฉุกเฉิน",
      phone: "089-100-3344",
      category: "งานซ่อมระบบเครือข่าย",
      deviceType: "อุปกรณ์ Network",
      brand: "Cisco",
      model: "Catalyst",
      serial: "NET-ER-02",
      location: "ห้องฉุกเฉิน โซนแพทย์",
      symptoms: ["เชื่อมต่อ Network ไม่ได้", "Internet ใช้งานไม่ได้"],
      symptomDetail: "เครื่องแพทย์หลายเครื่องหลุดเน็ตพร้อมกัน",
      notes: "กระทบการดึงผลแล็บ",
      status: "accepted",
      daysAgo: 1,
    },
    {
      reporterName: "นายวิชัย มั่นคง",
      position: "เจ้าหน้าที่ห้องปฏิบัติการ",
      department: "ห้องปฏิบัติการ",
      phone: "086-778-9012",
      category: "งานซ่อมอุปกรณ์ทางการแพทย์",
      deviceType: "อุปกรณ์ทางการแพทย์",
      brand: "Sysmex",
      model: "XN-550",
      serial: "MED-LAB-021",
      location: "ห้องแล็บเคมีคลินิก",
      symptoms: ["เปิดติดแต่ใช้งานไม่ได้", "อุปกรณ์ชำรุด"],
      symptomDetail: "เครื่องวิเคราะห์ไม่ดูดตัวอย่าง",
      notes: "แจ้งเวรซ่อมบำรุงแล้ว",
      status: "new",
      daysAgo: 0,
    },
    {
      reporterName: "นางอรทัย พิมพ์ใจ",
      position: "เจ้าหน้าที่การเงิน",
      department: "งานการเงินและบัญชี",
      phone: "083-555-6677",
      category: "งานระบบสารสนเทศ",
      deviceType: "คอมพิวเตอร์",
      brand: "Dell",
      model: "OptiPlex",
      serial: "IT-FIN-033",
      location: "เคาน์เตอร์การเงิน",
      symptoms: ["โปรแกรมมีปัญหา"],
      symptomDetail: "ระบบออกใบเสร็จขึ้น error หลังตัดยอด",
      notes: "",
      status: "completed",
      daysAgo: 8,
    },
    {
      reporterName: "นายสมชาย แสงทอง",
      position: "เจ้าหน้าที่ไอที",
      department: "งานสารสนเทศ",
      phone: "084-222-1188",
      category: "งานไฟฟ้า",
      deviceType: "UPS",
      brand: "APC",
      model: "Smart-UPS 1500",
      serial: "UPS-SRV-004",
      location: "ห้องเซิร์ฟเวอร์ ชั้น 2",
      symptoms: ["เปิดไม่ติด", "อุปกรณ์ชำรุด"],
      symptomDetail: "UPS ไม่จ่ายไฟสำรองเมื่อไฟตก",
      notes: "แบตเตอรี่ใกล้หมดอายุ",
      status: "waiting_parts",
      daysAgo: 6,
    },
    {
      reporterName: "นางสาวปิยะดา บุญมา",
      position: "พยาบาลวิชาชีพ",
      department: "หอผู้ป่วยศัลยกรรม",
      phone: "081-909-4455",
      category: "งานซ่อมคอมพิวเตอร์",
      deviceType: "Notebook",
      brand: "Lenovo",
      model: "ThinkPad E14",
      serial: "NB-SUR-019",
      location: "หอผู้ป่วยศัลยกรรม ชั้น 4",
      symptoms: ["จอไม่แสดงผล"],
      symptomDetail: "จอดำ แต่ไฟเครื่องติด",
      notes: "",
      status: "in_progress",
      daysAgo: 3,
    },
    {
      reporterName: "นายเกรียงไกร ดีมาก",
      position: "เจ้าหน้าที่เภสัชกรรม",
      department: "เภสัชกรรม",
      phone: "087-333-2211",
      category: "งานซ่อมเครื่องพิมพ์",
      deviceType: "เครื่องพิมพ์",
      brand: "HP",
      model: "LaserJet Pro",
      serial: "PRN-PHARM-012",
      location: "ห้องจ่ายยาผู้ป่วยนอก",
      symptoms: ["พิมพ์งานไม่ได้"],
      symptomDetail: "พิมพ์ฉลากยาไม่ออก",
      notes: "ยกเลิกเพราะเปลี่ยนเครื่องสำรองแล้ว",
      status: "cancelled",
      daysAgo: 10,
    },
    {
      reporterName: "นางมณีรัตน์ ใจดี",
      position: "หัวหน้าพยาบาล",
      department: "งานการพยาบาล",
      phone: "080-111-7788",
      category: "งานซ่อมระบบเครือข่าย",
      deviceType: "เครื่องอ่านบัตร",
      brand: "ACS",
      model: "ACR122U",
      serial: "CRD-NUR-007",
      location: "จุดลงทะเบียนพยาบาล",
      symptoms: ["เปิดติดแต่ใช้งานไม่ได้"],
      symptomDetail: "อ่านบัตรประชาชนไม่ได้",
      notes: "",
      status: "completed",
      daysAgo: 12,
    },
    {
      reporterName: "นายอดิศักดิ์ นาคินทร์",
      position: "เจ้าหน้าที่โภชนาการ",
      department: "งานโภชนาการ",
      phone: "085-666-9900",
      category: "งานอื่น ๆ",
      deviceType: "จอ Monitor",
      brand: "Samsung",
      model: "24 inch",
      serial: "MON-NUT-003",
      location: "ห้องจัดเมนูอาหาร",
      symptoms: ["จอไม่แสดงผล", "เครื่องช้า"],
      symptomDetail: "จอวับ ๆ แล้วดับ",
      notes: "",
      status: "new",
      daysAgo: 0,
    },
    {
      reporterName: "นางสาวรัตนาภรณ์ ศรีทอง",
      position: "พยาบาลห้องผ่าตัด",
      department: "ห้องผ่าตัด",
      phone: "088-700-1234",
      category: "งานซ่อมอุปกรณ์ทางการแพทย์",
      deviceType: "อุปกรณ์ทางการแพทย์",
      brand: "Philips",
      model: "IntelliVue",
      serial: "MED-OR-011",
      location: "ห้องผ่าตัด 2",
      symptoms: ["อุปกรณ์ชำรุด"],
      symptomDetail: "สายวัดสัญญาณหลวม หน้าจอแจ้ง loose lead",
      notes: "ต้องการช่างเวรด่วน",
      status: "accepted",
      daysAgo: 1,
    },
    {
      reporterName: "นายภูวดล อินทร์แก้ว",
      position: "เจ้าหน้าที่ไอที",
      department: "งานสารสนเทศ",
      phone: "084-222-1199",
      category: "งานระบบสารสนเทศ",
      deviceType: "คอมพิวเตอร์",
      brand: "Acer",
      model: "Veriton",
      serial: "IT-HIS-088",
      location: "ห้องควบคุมระบบ HIS",
      symptoms: ["เครื่องค้าง", "โปรแกรมมีปัญหา"],
      symptomDetail: "เซสชัน HIS หลุดบ่อย",
      notes: "",
      status: "in_progress",
      daysAgo: 5,
    },
    {
      reporterName: "นางเบญจวรรณ สุขสันต์",
      position: "เจ้าหน้าที่ห้องฉุกเฉิน",
      department: "ห้องฉุกเฉิน",
      phone: "089-100-3399",
      category: "งานซ่อมคอมพิวเตอร์",
      deviceType: "คอมพิวเตอร์",
      brand: "HP",
      model: "ProDesk",
      serial: "IT-ER-006",
      location: "เคาน์เตอร์ ER",
      symptoms: ["เปิดไม่ติด"],
      symptomDetail: "กดปุ่มเปิดแล้วไม่ติด ไฟไม่ขึ้น",
      notes: "ทดลองเปลี่ยนสายไฟแล้ว",
      status: "completed",
      daysAgo: 15,
    },
    {
      reporterName: "นายจักรินทร์ พงษ์ไทย",
      position: "เจ้าหน้าที่เวชระเบียน",
      department: "งานเวชระเบียน",
      phone: "082-441-2290",
      category: "งานซ่อมเครื่องพิมพ์",
      deviceType: "เครื่องสแกน",
      brand: "Fujitsu",
      model: "fi-7160",
      serial: "SCN-MR-002",
      location: "จุดสแกนเอกสาร",
      symptoms: ["เปิดติดแต่ใช้งานไม่ได้"],
      symptomDetail: "สแกนแล้วไฟล์ไม่ขึ้นในเครื่อง",
      notes: "",
      status: "new",
      daysAgo: 0,
    },
  ];

  return samples.map((item, index) => {
    const created = new Date();
    created.setDate(created.getDate() - item.daysAgo);
    created.setHours(9 + (index % 8), (index * 7) % 60, 0, 0);
    return {
      id: formatTicketId(year, index + 1),
      reporterName: item.reporterName,
      position: item.position,
      department: item.department,
      phone: item.phone,
      reportedAt: created.toISOString(),
      category: item.category,
      deviceType: item.deviceType,
      brand: item.brand,
      model: item.model,
      serial: item.serial,
      location: item.location,
      symptoms: item.symptoms,
      symptomDetail: item.symptomDetail,
      notes: item.notes,
      images: [],
      status: item.status,
      updatedAt: created.toISOString(),
    };
  });
}

export function loadJobs() {
  const existing = readJson(JOBS_KEY, null);
  if (Array.isArray(existing) && existing.length > 0) return existing;
  const seeded = seedJobs();
  localStorage.setItem(JOBS_KEY, JSON.stringify(seeded));
  localStorage.setItem(SEQ_KEY, String(seeded.length));
  return seeded;
}

export function saveJobs(jobs) {
  localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
}

export function nextTicketId(jobs) {
  const year = new Date().getFullYear();
  const stored = Number(localStorage.getItem(SEQ_KEY) || 0);
  const maxFromJobs = jobs.reduce((max, job) => {
    const match = String(job.id || "").match(/REP-(\d+)-(\d+)/);
    if (!match) return max;
    const n = Number(match[2]);
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0);
  const seq = Math.max(stored, maxFromJobs) + 1;
  localStorage.setItem(SEQ_KEY, String(seq));
  return formatTicketId(year, seq);
}

export function createJob(jobs, payload) {
  const id = nextTicketId(jobs);
  const now = new Date().toISOString();
  const job = {
    id,
    status: "new",
    updatedAt: now,
    images: payload.images || [],
    ...payload,
  };
  const next = [job, ...jobs];
  saveJobs(next);
  return { job, jobs: next };
}

export function updateJobStatus(jobs, id, status) {
  const next = jobs.map((job) =>
    job.id === id
      ? { ...job, status, updatedAt: new Date().toISOString() }
      : job
  );
  saveJobs(next);
  return next;
}

export function findJob(jobs, query) {
  const q = String(query || "")
    .trim()
    .toUpperCase();
  if (!q) return null;
  return jobs.find((job) => job.id.toUpperCase() === q) || null;
}

export function countBy(jobs, key) {
  const map = {};
  for (const job of jobs) {
    const value = job[key] || "ไม่ระบุ";
    map[value] = (map[value] || 0) + 1;
  }
  return map;
}

export function countSymptoms(jobs) {
  const map = {};
  for (const job of jobs) {
    for (const s of job.symptoms || []) {
      map[s] = (map[s] || 0) + 1;
    }
  }
  for (const s of SYMPTOMS) {
    if (!(s in map)) map[s] = map[s] || 0;
  }
  return map;
}

