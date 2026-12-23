/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import { analyzeFault } from "../data/analysis.js";
import {
  applyStatus,
  jobCost,
  loadState,
  myTechJobs,
  nextId,
  notificationsFor,
  notify,
  saveState,
  visibleJobs,
} from "../data/cmms.js";
import { uid } from "../lib/format.js";

const Ctx = createContext(null);

function persist(next) {
  saveState({
    users: next.users,
    jobs: next.jobs,
    notifications: next.notifications,
    master: next.master,
    seq: next.seq,
  });
  return next;
}

export function AppProvider({ children }) {
  const initial = loadState();
  const [users, setUsers] = useState(initial.users);
  const [jobs, setJobs] = useState(initial.jobs);
  const [notifications, setNotifications] = useState(initial.notifications);
  const [master, setMaster] = useState(initial.master);
  const [seq, setSeq] = useState(initial.seq);
  const [sessionUserId, setSessionUserId] = useState(() => {
    try {
      return localStorage.getItem("hospital.cmms.session") || "";
    } catch {
      return "";
    }
  });

  const user = users.find((u) => u.id === sessionUserId) || null;

  const login = (username, password) => {
    const found = users.find(
      (u) => u.username === username.trim() && u.password === password
    );
    if (!found) return false;
    setSessionUserId(found.id);
    localStorage.setItem("hospital.cmms.session", found.id);
    return true;
  };

  const logout = () => {
    setSessionUserId("");
    localStorage.removeItem("hospital.cmms.session");
  };

  const createJob = (payload) => {
    const id = nextId(seq);
    const now = payload.reportedAt || new Date().toISOString();
    const analysis = payload.analysis || analyzeFault(payload);
    const job = {
      id,
      reporterName: payload.reporterName,
      reporterId: user?.id || "",
      position: payload.position,
      department: payload.department,
      phone: payload.phone,
      reportedAt: now,
      category: payload.category,
      deviceType: payload.deviceType,
      brand: payload.brand || "",
      model: payload.model || "",
      serial: payload.serial || "",
      location: payload.location,
      symptoms: payload.symptoms || [],
      symptomDetail: payload.symptomDetail || "",
      notes: payload.notes || "",
      images: payload.images || [],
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
      confirmation: {
        confirmed: false,
        confirmedAt: null,
        confirmedBy: "",
        note: "",
      },
      beforeImages: [],
      afterImages: [],
      analysis,
      timeline: [
        {
          id: uid("ev"),
          status: "reported",
          at: now,
          actor: payload.reporterName,
          technician: "",
          detail: `${payload.department} แจ้งซ่อม${payload.deviceType}`,
        },
        {
          id: uid("ev"),
          status: "waiting_tech",
          at: now,
          actor: "ระบบ",
          technician: "",
          detail: "รอช่างรับงาน",
        },
      ],
      workLogs: [],
      updatedAt: now,
    };
    const nextJobs = [job, ...jobs];
    const nextN = notify(notifications, {
      type: "new_job",
      title: "มีงานแจ้งซ่อมใหม่",
      message: `${id} ${payload.deviceType} ${payload.department}`,
      jobId: id,
      audienceRoles: ["technician", "admin"],
    });
    persist({
      users,
      jobs: nextJobs,
      notifications: nextN,
      master,
      seq: seq + 1,
    });
    setJobs(nextJobs);
    setNotifications(nextN);
    setSeq(seq + 1);
    return job;
  };

  const patchJob = (id, updater, extraNotify) => {
    let updated = null;
    const nextJobs = jobs.map((job) => {
      if (job.id !== id) return job;
      updated = updater(job);
      return updated;
    });
    let nextN = notifications;
    if (updated && extraNotify) {
      const item = extraNotify(updated);
      if (item) {
        nextN = notify(notifications, item);
        setNotifications(nextN);
      }
    }
    setJobs(nextJobs);
    persist({ users, jobs: nextJobs, notifications: nextN, master, seq });
    return updated;
  };

  const acceptJob = (id) => {
    if (!user) return null;
    return patchJob(
      id,
      (job) =>
        applyStatus(
          {
            ...job,
            technician: user.name,
            technicianId: user.id,
          },
          {
            status: "accepted",
            actor: user.name,
            technician: user.name,
            detail: "รับงานซ่อม",
          }
        ),
      (job) => ({
        type: "accepted",
        title: "ช่างรับงานแล้ว",
        message: `${job.id} รับโดย ${user.name}`,
        jobId: job.id,
        audienceRoles: ["admin"],
        audienceUsers: job.reporterId ? [job.reporterId] : [],
      })
    );
  };

  const changeStatus = (id, status, detail) => {
    if (!user) return null;
    const labels = {
      in_progress: "เริ่มดำเนินการ",
      waiting_parts: "รออะไหล่",
      done: "ดำเนินการเสร็จสิ้น",
      pending_confirm: "รอการยืนยันจากหน่วยงาน",
      closed: "ปิดงาน",
      cancelled: "ยกเลิกงาน",
    };
    return patchJob(
      id,
      (job) =>
        applyStatus(job, {
          status,
          actor: user.name,
          technician: job.technician || user.name,
          detail: detail || labels[status] || STATUSES_FALLBACK(status),
        }),
      (job) => {
        if (status === "in_progress") {
          return {
            type: "in_progress",
            title: "ช่างกำลังดำเนินการ",
            message: `${job.id} ${job.deviceType} ${job.department}`,
            jobId: job.id,
            audienceRoles: ["admin"],
            audienceUsers: job.reporterId ? [job.reporterId] : [],
          };
        }
        if (status === "done" || status === "pending_confirm") {
          return {
            type: status === "pending_confirm" ? "pending_confirm" : "done",
            title:
              status === "pending_confirm"
                ? "รอการยืนยันจากหน่วยงาน"
                : "งานซ่อมเสร็จแล้ว",
            message: `${job.id} ${job.department}`,
            jobId: job.id,
            audienceRoles: ["admin", "reporter"],
            audienceUsers: job.reporterId ? [job.reporterId] : [],
          };
        }
        return null;
      }
    );
  };

  const saveJobFields = (id, fields, logDetail) =>
    patchJob(id, (job) => ({
      ...job,
      ...fields,
      updatedAt: new Date().toISOString(),
      workLogs: logDetail
        ? [
            ...(job.workLogs || []),
            {
              id: uid("log"),
              at: new Date().toISOString(),
              actor: user?.name || "",
              detail: logDetail,
            },
          ]
        : job.workLogs,
    }));

  const confirmJob = (id, noteText) => {
    if (!user) return null;
    return patchJob(
      id,
      (job) =>
        applyStatus(
          {
            ...job,
            confirmation: {
              confirmed: true,
              confirmedAt: new Date().toISOString(),
              confirmedBy: user.name,
              note: noteText || "หน่วยงานยืนยันการใช้งาน",
            },
          },
          {
            status: "closed",
            actor: user.name,
            technician: job.technician,
            detail: "หน่วยงานยืนยันการใช้งาน",
          }
        ),
      (job) => ({
        type: "closed",
        title: "ปิดงานแล้ว",
        message: `${job.id} หน่วยงานยืนยันการซ่อม`,
        jobId: job.id,
        audienceRoles: ["admin", "technician"],
      })
    );
  };

  const assignJob = (id, technicianUser) =>
    patchJob(
      id,
      (job) => ({
        ...job,
        technician: technicianUser.name,
        technicianId: technicianUser.id,
        updatedAt: new Date().toISOString(),
        workLogs: [
          ...(job.workLogs || []),
          {
            id: uid("log"),
            at: new Date().toISOString(),
            actor: user?.name || "ผู้ดูแลระบบ",
            detail: `มอบหมายงานให้ ${technicianUser.name}`,
          },
        ],
      }),
      (job) => ({
        type: "assigned",
        title: "ได้รับมอบหมายงานซ่อม",
        message: `${job.id} มอบหมายให้ ${technicianUser.name}`,
        jobId: job.id,
        audienceRoles: [],
        audienceUsers: [technicianUser.id],
      })
    );

  const markRead = (id) => {
    const nextN = notifications.map((n) =>
      n.id === id && user && !n.readBy.includes(user.id)
        ? { ...n, readBy: [...n.readBy, user.id] }
        : n
    );
    setNotifications(nextN);
    persist({ users, jobs, notifications: nextN, master, seq });
  };

  const markAllRead = () => {
    if (!user) return;
    const nextN = notifications.map((n) =>
      notificationsFor(user, [n]).length && !n.readBy.includes(user.id)
        ? { ...n, readBy: [...n.readBy, user.id] }
        : n
    );
    setNotifications(nextN);
    persist({ users, jobs, notifications: nextN, master, seq });
  };

  const saveUsers = (nextUsers) => {
    setUsers(nextUsers);
    persist({ users: nextUsers, jobs, notifications, master, seq });
  };

  const saveMaster = (nextMaster) => {
    setMaster(nextMaster);
    persist({ users, jobs, notifications, master: nextMaster, seq });
  };

  const inbox = user ? notificationsFor(user, notifications) : [];
  const unread = user
    ? inbox.filter((n) => !n.readBy.includes(user.id))
    : [];

  const value = {
    user,
    users,
    jobs,
    notifications: inbox,
    unread,
    master,
    login,
    logout,
    createJob,
    acceptJob,
    changeStatus,
    saveJobFields,
    confirmJob,
    assignJob,
    markRead,
    markAllRead,
    saveUsers,
    saveMaster,
    visibleJobs: user ? visibleJobs(jobs, user) : [],
    myTechJobs: user ? myTechJobs(jobs, user) : [],
    jobCost,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function STATUSES_FALLBACK(status) {
  return status;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp ต้องอยู่ภายใต้ AppProvider");
  return ctx;
}
