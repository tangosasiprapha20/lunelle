import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ACTION_LABEL, nextStatuses, STATUSES, TECHNICIANS } from "../data/constants.js";
import AnalysisPanel from "../components/AnalysisPanel.jsx";
import JobTimeline from "../components/JobTimeline.jsx";
import { Field, SectionCard, StatusBadge, UrgencyBadge } from "../components/Badges.jsx";
import { useApp } from "../context/AppStore.jsx";
import { can } from "../data/roles.js";
import { formatDateTime } from "../lib/format.js";
import { readImages } from "../lib/export.js";

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    user,
    users,
    jobs,
    acceptJob,
    changeStatus,
    saveJobFields,
    confirmJob,
    assignJob,
    jobCost,
  } = useApp();
  const job = jobs.find((j) => j.id === id);
  const [confirmNote, setConfirmNote] = useState("");
  const [inspect, setInspect] = useState("");
  const [result, setResult] = useState("");
  const [part, setPart] = useState({ name: "", qty: 1, cost: 0 });
  const [statusDetail, setStatusDetail] = useState("");
  const [statusTo, setStatusTo] = useState("");

  if (!job) {
    return (
      <p className="rounded-xl bg-white p-6 text-slate-600">ไม่พบงานนี้</p>
    );
  }

  const isTech = can(user, "techActions");
  const isAdmin = user.role === "admin";
  const isOwner =
    job.reporterId === user.id || job.reporterName === user.name;
  const techs = users.filter((u) => u.role === "technician");

  const addImages = async (field, event) => {
    try {
      const files = await readImages(event.target.files);
      saveJobFields(job.id, { [field]: [...(job[field] || []), ...files] }, "อัปโหลดรูปภาพ");
    } catch (err) {
      alert(err.message);
    }
    event.target.value = "";
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-sm text-[#1d4ed8]"
          >
            ← กลับ
          </button>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{job.id}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusBadge status={job.status} />
            <UrgencyBadge value={job.analysis?.urgency} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {isTech && job.status === "waiting_tech" && (
            <button
              className="rounded-xl bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white"
              onClick={() => acceptJob(job.id)}
            >
              รับงาน
            </button>
          )}
          {isOwner && job.status === "pending_confirm" && (
            <button
              className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
              onClick={() => confirmJob(job.id, confirmNote)}
            >
              ยืนยันการซ่อมเสร็จ
            </button>
          )}
        </div>
      </div>

      <SectionCard index={1} title="ข้อมูลการแจ้งซ่อม">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="เลขที่งาน">{job.id}</Field>
          <Field label="วันที่-เวลาที่แจ้ง">{formatDateTime(job.reportedAt)}</Field>
          <Field label="หมวดงาน">{job.category}</Field>
          <Field label="ผู้แจ้ง">{job.reporterName}</Field>
          <Field label="ตำแหน่ง">{job.position}</Field>
          <Field label="โทรศัพท์">{job.phone}</Field>
        </div>
      </SectionCard>

      <SectionCard index={2} title="ข้อมูลหน่วยงาน">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="หน่วยงาน / แผนก">{job.department}</Field>
          <Field label="สถานที่ตั้งอุปกรณ์">{job.location}</Field>
        </div>
      </SectionCard>

      <SectionCard index={3} title="ข้อมูลอุปกรณ์">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="ประเภท">{job.deviceType}</Field>
          <Field label="ยี่ห้อ">{job.brand || "-"}</Field>
          <Field label="รุ่น">{job.model || "-"}</Field>
          <Field label="Serial / รหัสครุภัณฑ์">{job.serial || "-"}</Field>
        </div>
      </SectionCard>

      <SectionCard index={4} title="อาการเสีย">
        <p className="text-sm">{(job.symptoms || []).join(", ")}</p>
        <p className="mt-2 text-sm text-slate-600">{job.symptomDetail || "-"}</p>
      </SectionCard>

      <SectionCard index={5} title="หมายเหตุ">
        <p className="whitespace-pre-wrap text-sm">{job.notes || "-"}</p>
      </SectionCard>

      <SectionCard index={6} title="รูปภาพประกอบ">
        <ImageGrid items={job.images} empty="ไม่มีรูปตอนแจ้งซ่อม" />
      </SectionCard>

      <SectionCard index={7} title="การวิเคราะห์สาเหตุ">
        <AnalysisPanel
          analysis={job.analysis}
          editable={isTech}
          onChange={(analysis) =>
            saveJobFields(job.id, { analysis }, "ปรับปรุงผลการวิเคราะห์สาเหตุ")
          }
        />
      </SectionCard>

      <SectionCard index={8} title="ช่างผู้รับผิดชอบ">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="ชื่อช่าง">{job.technician || "ยังไม่ระบุ"}</Field>
          <Field label="วันเวลาที่รับงาน">{formatDateTime(job.acceptedAt)}</Field>
        </div>
        {isAdmin && (
          <label className="mt-4 block max-w-sm text-sm">
            มอบหมายงานให้ช่าง
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              value={job.technicianId || ""}
              onChange={(e) => {
                const tech = techs.find((t) => t.id === e.target.value);
                if (tech) assignJob(job.id, tech);
              }}
            >
              <option value="">เลือกช่าง</option>
              {techs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </SectionCard>

      <SectionCard index={9} title="ประวัติการดำเนินงาน">
        {(job.workLogs || []).length === 0 ? (
          <p className="text-sm text-slate-500">ยังไม่มีบันทึกการดำเนินงาน</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {(job.workLogs || []).map((log) => (
              <li key={log.id} className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-xs text-slate-500">{formatDateTime(log.at)}</p>
                <p className="font-medium">{log.actor}</p>
                <p>{log.detail}</p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <SectionCard index={10} title="Timeline สถานะ">
        <JobTimeline timeline={job.timeline} currentStatus={job.status} />
      </SectionCard>

      <SectionCard index={11} title="ผลการซ่อม">
        <p className="whitespace-pre-wrap text-sm">{job.repairResult || "-"}</p>
        {isTech && (
          <div className="mt-3 space-y-2">
            <textarea
              value={result}
              onChange={(e) => setResult(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              placeholder="เพิ่มรายละเอียดการซ่อม / ผลการซ่อม"
            />
            <button
              className="rounded-xl bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white"
              onClick={() => {
                if (!result.trim()) return;
                saveJobFields(
                  job.id,
                  { repairResult: [job.repairResult, result.trim()].filter(Boolean).join("\n") },
                  result.trim()
                );
                setResult("");
              }}
            >
              บันทึกผลการซ่อม
            </button>
          </div>
        )}
      </SectionCard>

      <SectionCard index={12} title="อะไหล่ที่เปลี่ยน">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="py-2">รายการ</th>
              <th>จำนวน</th>
              <th>ราคา</th>
            </tr>
          </thead>
          <tbody>
            {(job.parts || []).map((p, i) => (
              <tr key={`${p.name}-${i}`} className="border-t">
                <td className="py-2">{p.name}</td>
                <td>{p.qty}</td>
                <td>{Number(p.cost).toLocaleString()} บาท</td>
              </tr>
            ))}
            {(job.parts || []).length === 0 && (
              <tr>
                <td colSpan={3} className="py-3 text-slate-500">
                  ยังไม่มีอะไหล่
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {isTech && (
          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            <input
              className="rounded-xl border px-3 py-2 text-sm"
              placeholder="ชื่ออะไหล่"
              value={part.name}
              onChange={(e) => setPart({ ...part, name: e.target.value })}
            />
            <input
              type="number"
              className="rounded-xl border px-3 py-2 text-sm"
              value={part.qty}
              onChange={(e) => setPart({ ...part, qty: Number(e.target.value) })}
            />
            <input
              type="number"
              className="rounded-xl border px-3 py-2 text-sm"
              placeholder="ราคา"
              value={part.cost}
              onChange={(e) => setPart({ ...part, cost: Number(e.target.value) })}
            />
            <button
              className="rounded-xl border border-[#1d4ed8] px-3 py-2 text-sm font-semibold text-[#1d4ed8]"
              onClick={() => {
                if (!part.name.trim()) return;
                saveJobFields(
                  job.id,
                  { parts: [...(job.parts || []), part] },
                  `เพิ่มอะไหล่ ${part.name}`
                );
                setPart({ name: "", qty: 1, cost: 0 });
              }}
            >
              เพิ่มอะไหล่
            </button>
          </div>
        )}
      </SectionCard>

      <SectionCard index={13} title="ค่าใช้จ่าย">
        <p className="text-2xl font-bold text-slate-900">
          {jobCost(job).toLocaleString()} บาท
        </p>
        {isTech && (
          <label className="mt-3 block max-w-xs text-sm">
            ค่าใช้จ่ายเพิ่มเติม
            <input
              type="number"
              className="mt-1 w-full rounded-xl border px-3 py-2"
              defaultValue={job.extraCost || 0}
              onBlur={(e) =>
                saveJobFields(job.id, { extraCost: Number(e.target.value) || 0 })
              }
            />
          </label>
        )}
      </SectionCard>

      <SectionCard index={14} title="วันที่ซ่อมเสร็จ">
        <Field label="ดำเนินการเสร็จสิ้น">{formatDateTime(job.completedAt)}</Field>
        <Field label="ปิดงาน">{formatDateTime(job.closedAt)}</Field>
      </SectionCard>

      <SectionCard index={15} title="การยืนยันจากหน่วยงาน">
        {job.confirmation?.confirmed ? (
          <div className="text-sm">
            <p>ยืนยันโดย {job.confirmation.confirmedBy}</p>
            <p className="text-slate-500">{formatDateTime(job.confirmation.confirmedAt)}</p>
            <p className="mt-2">{job.confirmation.note}</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-slate-500">ยังไม่มีการยืนยันจากหน่วยงาน</p>
            {isOwner && job.status === "pending_confirm" && (
              <>
                <textarea
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                  rows={2}
                  value={confirmNote}
                  onChange={(e) => setConfirmNote(e.target.value)}
                  placeholder="เช่น ใช้งานได้ปกติแล้ว"
                />
                <button
                  className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
                  onClick={() => confirmJob(job.id, confirmNote)}
                >
                  ยืนยันการซ่อมเสร็จ
                </button>
              </>
            )}
          </div>
        )}
      </SectionCard>

      {isTech && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold">การดำเนินงานของช่าง</h2>
          <div className="mb-4 flex flex-wrap gap-2">
            {job.status === "accepted" && (
              <button
                className="rounded-xl bg-[#1d4ed8] px-3 py-2 text-sm text-white"
                onClick={() => changeStatus(job.id, "in_progress", "เริ่มดำเนินการ")}
              >
                เริ่มดำเนินการ
              </button>
            )}
            <label className="rounded-xl border px-3 py-2 text-sm">
              รูปก่อนซ่อม
              <input type="file" accept="image/*" hidden onChange={(e) => addImages("beforeImages", e)} />
            </label>
            <label className="rounded-xl border px-3 py-2 text-sm">
              รูปหลังซ่อม
              <input type="file" accept="image/*" hidden onChange={(e) => addImages("afterImages", e)} />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <ImageGrid items={job.beforeImages} empty="ยังไม่มีรูปก่อนซ่อม" />
            <ImageGrid items={job.afterImages} empty="ยังไม่มีรูปหลังซ่อม" />
          </div>
          <textarea
            className="mt-4 w-full rounded-xl border px-3 py-2 text-sm"
            rows={3}
            value={inspect}
            onChange={(e) => setInspect(e.target.value)}
            placeholder="บันทึกผลการตรวจสอบ"
          />
          <button
            className="mt-2 rounded-xl border border-[#1d4ed8] px-4 py-2 text-sm font-semibold text-[#1d4ed8]"
            onClick={() => {
              if (!inspect.trim()) return;
              saveJobFields(
                job.id,
                { inspectionNote: [job.inspectionNote, inspect.trim()].filter(Boolean).join("\n") },
                inspect.trim()
              );
              setInspect("");
            }}
          >
            บันทึกผลการตรวจสอบ
          </button>

          <div className="mt-5 grid gap-2 md:grid-cols-3">
            <select
              className="rounded-xl border px-3 py-2 text-sm"
              value={statusTo}
              onChange={(e) => setStatusTo(e.target.value)}
            >
              <option value="">เปลี่ยนสถานะ</option>
              {nextStatuses(job.status).map((s) => (
                <option key={s} value={s}>
                  {ACTION_LABEL[s] || STATUSES[s].label}
                </option>
              ))}
            </select>
            <input
              className="rounded-xl border px-3 py-2 text-sm md:col-span-2"
              placeholder="รายละเอียดการดำเนินงาน"
              value={statusDetail}
              onChange={(e) => setStatusDetail(e.target.value)}
            />
          </div>
          <div className="mt-2 flex gap-2">
            <button
              className="rounded-xl bg-slate-800 px-4 py-2 text-sm text-white"
              onClick={() => {
                if (!statusTo) return;
                changeStatus(job.id, statusTo, statusDetail);
                setStatusTo("");
                setStatusDetail("");
              }}
            >
              บันทึกสถานะ
            </button>
            {job.status === "pending_confirm" || job.status === "done" ? (
              <button
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm text-white"
                onClick={() => changeStatus(job.id, "closed", "ปิดงาน")}
              >
                ปิดงาน
              </button>
            ) : null}
          </div>
        </section>
      )}

      <p className="text-xs text-slate-400">
        รายการช่างในระบบ: {TECHNICIANS.join(", ")} ·{" "}
        <Link to="/jobs" className="text-[#1d4ed8]">
          กลับหน้ารายการ
        </Link>
      </p>
    </div>
  );
}

function ImageGrid({ items = [], empty }) {
  if (!items.length) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {items.map((img, i) => (
        <img
          key={`${img.name}-${i}`}
          src={img.dataUrl}
          alt={img.name}
          className="h-24 w-full rounded-xl object-cover"
        />
      ))}
    </div>
  );
}
