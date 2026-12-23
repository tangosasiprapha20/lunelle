import {
  CATEGORIES,
  DEPARTMENTS,
  DEVICE_TYPES,
  STATUSES,
} from "./constants.js";
import { analyzeFault } from "./analysis.js";
import { SLA_HOURS, uid } from "../lib/format.js";

const KEY = "hospital.cmms.v3";

function readState() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function atDays(daysAgo, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function ev(status, at, actor, technician, detail) {
  return { id: uid("ev"), status, at, actor, technician: technician || "", detail };
}

function note(at, actor, detail) {
  return { id: uid("log"), at, actor, detail };
}

export const DEMO_USERS = [
  {
    id: "u-admin",
    username: "admin",
    password: "1234",
    name: "นางสาวอรอุมา ระบบงาน",
    role: "admin",
    department: "งานสารสนเทศ",
    position: "ผู้ดูแลระบบ",
    phone: "02-100-0001",
  },
  {
    id: "u-tech",
    username: "tech",
    password: "1234",
    name: "นายสมชาย ใจดี",
    role: "technician",
    department: "งานซ่อมบำรุง",
    position: "ช่างซ่อมคอมพิวเตอร์",
    phone: "08-1111-2001",
  },
  {
    id: "u-tech2",
    username: "tech2",
    password: "1234",
    name: "นางสาวพิมพ์ชนก วงศ์ซ่อม",
    role: "technician",
    department: "งานซ่อมบำรุง",
    position: "ช่างซ่อมทั่วไป",
    phone: "08-1111-2002",
  },
  {
    id: "u-user",
    username: "user",
    password: "1234",
    name: "นายธนากร ศรีสุข",
    role: "reporter",
    department: "งานเวชระเบียน",
    position: "เจ้าหน้าที่เวชระเบียน",
    phone: "08-2222-3001",
  },
];

function seedJobs() {
  const tech = "นายสมชาย ใจดี";
  const tech2 = "นางสาวพิมพ์ชนก วงศ์ซ่อม";

  const printerStart = atDays(0, 9, 15);
  const jobs = [
    {
      id: "REP-2026-00001",
      reporterName: "นายธนากร ศรีสุข",
      reporterId: "u-user",
      position: "เจ้าหน้าที่เวชระเบียน",
      department: "งานเวชระเบียน",
      phone: "082-441-2203",
      reportedAt: printerStart,
      category: "งานซ่อมเครื่องพิมพ์",
      deviceType: "เครื่องพิมพ์",
      brand: "HP",
      model: "LaserJet Pro",
      serial: "PRN-MR-001",
      location: "งานเวชระเบียน ชั้น 1",
      symptoms: ["พิมพ์งานไม่ได้", "กระดาษติด"],
      symptomDetail: "พิมพ์ใบรายงานไม่ได้ กระดาษติดซ้ำ",
      notes: "ใช้งานช่วงเช้ามีคนรอรับบริการจำนวนมาก",
      images: [],
      technician: tech,
      technicianId: "u-tech",
      acceptedAt: atDays(0, 9, 30),
      status: "closed",
      completedAt: atDays(0, 11, 30),
      closedAt: atDays(0, 11, 45),
      repairResult: "เปลี่ยนชุด Roller เนื่องจากเสื่อมสภาพ ทดสอบพิมพ์ผ่านแล้ว",
      inspectionNote: "ตรวจพบกระดาษติดที่ชุดป้อน และ Roller แข็งตัว",
      parts: [{ name: "ชุด Roller", qty: 1, cost: 850 }],
      extraCost: 0,
      confirmation: {
        confirmed: true,
        confirmedAt: atDays(0, 11, 45),
        confirmedBy: "นายธนากร ศรีสุข",
        note: "หน่วยงานยืนยันการใช้งานได้ปกติ",
      },
      beforeImages: [],
      afterImages: [],
      timeline: [
        ev("reported", printerStart, "นายธนากร ศรีสุข", "", "หน่วยงานเวชระเบียนแจ้งซ่อมเครื่องพิมพ์"),
        ev("waiting_tech", atDays(0, 9, 16), "ระบบ", "", "รอช่างรับงาน"),
        ev("accepted", atDays(0, 9, 30), tech, tech, "รับงานซ่อม"),
        ev("in_progress", atDays(0, 10, 0), tech, tech, "เข้าตรวจสอบเครื่องพิมพ์"),
        ev("done", atDays(0, 11, 30), tech, tech, "เปลี่ยนชุด Roller เนื่องจากเสื่อมสภาพ"),
        ev("pending_confirm", atDays(0, 11, 35), tech, tech, "รอผู้แจ้งยืนยัน"),
        ev("closed", atDays(0, 11, 45), "นายธนากร ศรีสุข", tech, "หน่วยงานยืนยันการใช้งาน"),
      ],
      workLogs: [
        note(atDays(0, 10, 0), tech, "เข้าตรวจสอบเครื่องพิมพ์"),
        note(atDays(0, 11, 30), tech, "เปลี่ยนชุด Roller และทดสอบพิมพ์"),
      ],
    },
    {
      id: "REP-2026-00002",
      reporterName: "นางสาวกมลวรรณ จันทร์เพ็ญ",
      reporterId: "",
      position: "พยาบาลวิชาชีพ",
      department: "หอผู้ป่วยอายุรกรรม",
      phone: "081-234-1101",
      reportedAt: atDays(2, 8, 40),
      category: "งานซ่อมคอมพิวเตอร์",
      deviceType: "คอมพิวเตอร์",
      brand: "HP",
      model: "EliteDesk 800",
      serial: "IT-WARD-0142",
      location: "หอผู้ป่วยอายุรกรรม ชั้น 3",
      symptoms: ["เครื่องช้า", "โปรแกรมมีปัญหา"],
      symptomDetail: "เปิด HIS แล้วค้างบ่อย",
      notes: "เกิดช่วงเวรเช้า",
      images: [],
      technician: tech,
      technicianId: "u-tech",
      acceptedAt: atDays(2, 9, 10),
      status: "in_progress",
      completedAt: null,
      closedAt: null,
      repairResult: "",
      inspectionNote: "พบ RAM ใช้งานเกือบเต็ม",
      parts: [],
      extraCost: 0,
      confirmation: { confirmed: false, confirmedAt: null, confirmedBy: "", note: "" },
      beforeImages: [],
      afterImages: [],
      timeline: [
        ev("reported", atDays(2, 8, 40), "นางสาวกมลวรรณ จันทร์เพ็ญ", "", "หอผู้ป่วยอายุรกรรมแจ้งซ่อมคอมพิวเตอร์"),
        ev("waiting_tech", atDays(2, 8, 41), "ระบบ", "", "รอช่างรับงาน"),
        ev("accepted", atDays(2, 9, 10), tech, tech, "รับงานซ่อม"),
        ev("in_progress", atDays(2, 9, 40), tech, tech, "กำลังตรวจสอบระบบ HIS"),
      ],
      workLogs: [note(atDays(2, 9, 40), tech, "กำลังตรวจสอบระบบ HIS")],
    },
    {
      id: "REP-2026-00003",
      reporterName: "พญ.สุนิสา วงศ์ดี",
      reporterId: "",
      position: "แพทย์",
      department: "ห้องฉุกเฉิน",
      phone: "089-100-3344",
      reportedAt: atDays(1, 7, 20),
      category: "งานซ่อมระบบเครือข่าย",
      deviceType: "อุปกรณ์ Network",
      brand: "Cisco",
      model: "Catalyst",
      serial: "NET-ER-02",
      location: "ห้องฉุกเฉิน โซนแพทย์",
      symptoms: ["เชื่อมต่อ Network ไม่ได้", "Internet ใช้งานไม่ได้"],
      symptomDetail: "เครื่องหลายเครื่องหลุดเน็ต",
      notes: "กระทบการดึงผลแล็บ",
      images: [],
      technician: tech2,
      technicianId: "u-tech2",
      acceptedAt: atDays(1, 7, 45),
      status: "accepted",
      completedAt: null,
      closedAt: null,
      repairResult: "",
      inspectionNote: "",
      parts: [],
      extraCost: 0,
      confirmation: { confirmed: false, confirmedAt: null, confirmedBy: "", note: "" },
      beforeImages: [],
      afterImages: [],
      timeline: [
        ev("reported", atDays(1, 7, 20), "พญ.สุนิสา วงศ์ดี", "", "ห้องฉุกเฉินแจ้งซ่อมระบบเครือข่าย"),
        ev("waiting_tech", atDays(1, 7, 21), "ระบบ", "", "รอช่างรับงาน"),
        ev("accepted", atDays(1, 7, 45), tech2, tech2, "รับงานซ่อม"),
      ],
      workLogs: [],
    },
    {
      id: "REP-2026-00004",
      reporterName: "นายวิชัย มั่นคง",
      reporterId: "",
      position: "เจ้าหน้าที่ห้องปฏิบัติการ",
      department: "ห้องปฏิบัติการ",
      phone: "086-778-9012",
      reportedAt: atDays(0, 8, 5),
      category: "งานซ่อมอุปกรณ์ทางการแพทย์",
      deviceType: "อุปกรณ์ทางการแพทย์",
      brand: "Sysmex",
      model: "XN-550",
      serial: "MED-LAB-021",
      location: "ห้องแล็บเคมีคลินิก",
      symptoms: ["เปิดติดแต่ใช้งานไม่ได้", "อุปกรณ์ชำรุด"],
      symptomDetail: "เครื่องวิเคราะห์ไม่ดูดตัวอย่าง",
      notes: "",
      images: [],
      technician: "",
      technicianId: "",
      acceptedAt: null,
      status: "waiting_tech",
      completedAt: null,
      closedAt: null,
      repairResult: "",
      inspectionNote: "",
      parts: [],
      extraCost: 0,
      confirmation: { confirmed: false, confirmedAt: null, confirmedBy: "", note: "" },
      beforeImages: [],
      afterImages: [],
      timeline: [
        ev("reported", atDays(0, 8, 5), "นายวิชัย มั่นคง", "", "ห้องปฏิบัติการแจ้งซ่อมอุปกรณ์ทางการแพทย์"),
        ev("waiting_tech", atDays(0, 8, 6), "ระบบ", "", "รอช่างรับงาน"),
      ],
      workLogs: [],
    },
    {
      id: "REP-2026-00005",
      reporterName: "นายสมชาย แสงทอง",
      reporterId: "",
      position: "เจ้าหน้าที่ไอที",
      department: "งานสารสนเทศ",
      phone: "084-222-1188",
      reportedAt: atDays(6, 10, 0),
      category: "งานไฟฟ้า",
      deviceType: "UPS",
      brand: "APC",
      model: "Smart-UPS 1500",
      serial: "UPS-SRV-004",
      location: "ห้องเซิร์ฟเวอร์ ชั้น 2",
      symptoms: ["เปิดไม่ติด", "อุปกรณ์ชำรุด"],
      symptomDetail: "UPS ไม่จ่ายไฟสำรอง",
      notes: "แบตเตอรี่ใกล้หมดอายุ",
      images: [],
      technician: tech,
      technicianId: "u-tech",
      acceptedAt: atDays(6, 10, 30),
      status: "waiting_parts",
      completedAt: null,
      closedAt: null,
      repairResult: "",
      inspectionNote: "ต้องเปลี่ยนชุดแบตเตอรี่",
      parts: [{ name: "ชุดแบตเตอรี่ UPS", qty: 1, cost: 4200 }],
      extraCost: 0,
      confirmation: { confirmed: false, confirmedAt: null, confirmedBy: "", note: "" },
      beforeImages: [],
      afterImages: [],
      timeline: [
        ev("reported", atDays(6, 10, 0), "นายสมชาย แสงทอง", "", "งานสารสนเทศแจ้งซ่อม UPS"),
        ev("waiting_tech", atDays(6, 10, 1), "ระบบ", "", "รอช่างรับงาน"),
        ev("accepted", atDays(6, 10, 30), tech, tech, "รับงานซ่อม"),
        ev("in_progress", atDays(6, 11, 0), tech, tech, "ตรวจสอบ UPS"),
        ev("waiting_parts", atDays(6, 13, 0), tech, tech, "รออะไหล่ชุดแบตเตอรี่"),
      ],
      workLogs: [note(atDays(6, 11, 0), tech, "ตรวจสอบ UPS พบแบตเสื่อม")],
    },
    {
      id: "REP-2026-00006",
      reporterName: "นางอรทัย พิมพ์ใจ",
      reporterId: "",
      position: "เจ้าหน้าที่การเงิน",
      department: "งานการเงินและบัญชี",
      phone: "083-555-6677",
      reportedAt: atDays(8, 9, 0),
      category: "งานระบบสารสนเทศ",
      deviceType: "คอมพิวเตอร์",
      brand: "Dell",
      model: "OptiPlex",
      serial: "IT-FIN-033",
      location: "เคาน์เตอร์การเงิน",
      symptoms: ["โปรแกรมมีปัญหา"],
      symptomDetail: "ระบบออกใบเสร็จ error",
      notes: "",
      images: [],
      technician: tech2,
      technicianId: "u-tech2",
      acceptedAt: atDays(8, 9, 20),
      status: "pending_confirm",
      completedAt: atDays(8, 14, 10),
      closedAt: null,
      repairResult: "ซ่อมการเชื่อมต่อฐานข้อมูลและทดสอบออกใบเสร็จสำเร็จ",
      inspectionNote: "พบ session timeout",
      parts: [],
      extraCost: 0,
      confirmation: { confirmed: false, confirmedAt: null, confirmedBy: "", note: "" },
      beforeImages: [],
      afterImages: [],
      timeline: [
        ev("reported", atDays(8, 9, 0), "นางอรทัย พิมพ์ใจ", "", "งานการเงินแจ้งซ่อมระบบสารสนเทศ"),
        ev("waiting_tech", atDays(8, 9, 1), "ระบบ", "", "รอช่างรับงาน"),
        ev("accepted", atDays(8, 9, 20), tech2, tech2, "รับงานซ่อม"),
        ev("in_progress", atDays(8, 10, 0), tech2, tech2, "ตรวจสอบโปรแกรมใบเสร็จ"),
        ev("done", atDays(8, 14, 10), tech2, tech2, "ซ่อมการเชื่อมต่อฐานข้อมูล"),
        ev("pending_confirm", atDays(8, 14, 15), tech2, tech2, "รอผู้แจ้งยืนยัน"),
      ],
      workLogs: [note(atDays(8, 14, 10), tech2, "ทดสอบออกใบเสร็จผ่าน")],
    },
  ];

  return jobs.map((job) => ({
    ...job,
    analysis: {
      ...analyzeFault(job),
      technicianNote: job.inspectionNote || "",
    },
    updatedAt: job.timeline.at(-1)?.at || job.reportedAt,
  }));
}

function seedNotifications(jobs) {
  return [
    {
      id: uid("nt"),
      type: "new_job",
      title: "มีงานแจ้งซ่อมใหม่",
      message: `${jobs[3].id} อุปกรณ์ทางการแพทย์ ห้องปฏิบัติการ`,
      jobId: jobs[3].id,
      at: jobs[3].reportedAt,
      audienceRoles: ["technician", "admin"],
      audienceUsers: [],
      readBy: [],
    },
    {
      id: uid("nt"),
      type: "accepted",
      title: "ช่างรับงานแล้ว",
      message: `${jobs[2].id} รับโดย ${jobs[2].technician}`,
      jobId: jobs[2].id,
      at: jobs[2].acceptedAt,
      audienceRoles: ["admin"],
      audienceUsers: [],
      readBy: [],
    },
    {
      id: uid("nt"),
      type: "in_progress",
      title: "ช่างกำลังดำเนินการ",
      message: `${jobs[1].id} คอมพิวเตอร์ หอผู้ป่วยอายุรกรรม`,
      jobId: jobs[1].id,
      at: jobs[1].updatedAt,
      audienceRoles: ["admin"],
      audienceUsers: [],
      readBy: [],
    },
    {
      id: uid("nt"),
      type: "done",
      title: "งานซ่อมเสร็จแล้ว",
      message: `${jobs[5].id} รอการยืนยันจากหน่วยงาน`,
      jobId: jobs[5].id,
      at: jobs[5].completedAt,
      audienceRoles: ["admin"],
      audienceUsers: [],
      readBy: [],
    },
    {
      id: uid("nt"),
      type: "pending_confirm",
      title: "รอการยืนยันจากหน่วยงาน",
      message: `${jobs[5].id} งานการเงินและบัญชี`,
      jobId: jobs[5].id,
      at: jobs[5].completedAt,
      audienceRoles: ["reporter", "admin"],
      audienceUsers: [],
      readBy: [],
    },
  ];
}

function defaultMaster() {
  return {
    hospitalName: "โรงพยาบาลศูนย์สุขภาพ",
    departments: [...DEPARTMENTS],
    categories: [...CATEGORIES],
    deviceTypes: [...DEVICE_TYPES],
    slaHours: { ...SLA_HOURS },
  };
}

export function defaultState() {
  const jobs = seedJobs();
  return {
    users: DEMO_USERS,
    jobs,
    notifications: seedNotifications(jobs),
    master: defaultMaster(),
    seq: jobs.length,
  };
}

export function loadState() {
  const saved = readState();
  if (saved?.jobs?.length) {
    return {
      users: saved.users?.length ? saved.users : DEMO_USERS,
      jobs: saved.jobs,
      notifications: saved.notifications || [],
      master: { ...defaultMaster(), ...(saved.master || {}) },
      seq: saved.seq || saved.jobs.length,
    };
  }
  const fresh = defaultState();
  writeState(fresh);
  return fresh;
}

export function saveState(state) {
  writeState(state);
}

export function nextId(seq) {
  const year = new Date().getFullYear();
  return `REP-${year}-${String(seq + 1).padStart(5, "0")}`;
}

export function visibleJobs(jobs, user) {
  if (!user) return [];
  if (user.role === "reporter") {
    return jobs.filter(
      (job) => job.reporterId === user.id || job.reporterName === user.name
    );
  }
  return jobs;
}

export function myTechJobs(jobs, user) {
  return jobs.filter(
    (job) =>
      job.status !== "cancelled" &&
      job.status !== "closed" &&
      (job.technicianId === user.id ||
        job.technician === user.name ||
        (!job.technician && job.status === "waiting_tech"))
  );
}

export function notify(notifications, item) {
  return [
    {
      id: uid("nt"),
      at: new Date().toISOString(),
      readBy: [],
      audienceUsers: [],
      audienceRoles: [],
      ...item,
    },
    ...notifications,
  ];
}

export function notificationsFor(user, notifications) {
  return notifications.filter((n) => {
    if (n.audienceUsers?.includes(user.id)) return true;
    if (n.audienceRoles?.includes(user.role)) return true;
    return false;
  });
}

export function jobCost(job) {
  const parts = (job.parts || []).reduce(
    (sum, p) => sum + Number(p.cost || 0) * Number(p.qty || 0),
    0
  );
  return parts + Number(job.extraCost || 0);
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
    for (const s of job.symptoms || []) map[s] = (map[s] || 0) + 1;
  }
  return map;
}

export function statusLabel(key) {
  return STATUSES[key]?.label || key;
}

export function applyStatus(job, { status, actor, technician, detail }) {
  const now = new Date().toISOString();
  const next = {
    ...job,
    status,
    updatedAt: now,
    technician: technician ?? job.technician,
    technicianId: job.technicianId,
    timeline: [
      ...(job.timeline || []),
      ev(status, now, actor, technician ?? job.technician, detail),
    ],
    workLogs: [
      ...(job.workLogs || []),
      note(now, actor, detail),
    ],
  };
  if (status === "accepted" && !next.acceptedAt) next.acceptedAt = now;
  if (status === "done") next.completedAt = now;
  if (status === "closed") next.closedAt = now;
  return next;
}
