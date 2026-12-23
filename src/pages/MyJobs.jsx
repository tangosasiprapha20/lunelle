import { Link } from "react-router-dom";
import { StatusBadge } from "../components/Badges.jsx";
import { useApp } from "../context/AppStore.jsx";

export default function MyJobs() {
  const { myTechJobs, acceptJob, changeStatus } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">งานของฉัน</h1>
        <p className="text-sm text-slate-500">
          งานที่ได้รับมอบหมายและงานที่รอช่างรับ
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {myTechJobs.map((job) => (
          <article
            key={job.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-bold text-slate-900">งาน #{job.id}</h2>
              <StatusBadge status={job.status} />
            </div>
            <dl className="mt-3 space-y-1 text-sm">
              <p>
                <span className="text-slate-500">อุปกรณ์: </span>
                {[job.deviceType, job.brand].filter(Boolean).join(" ")}
              </p>
              <p>
                <span className="text-slate-500">หน่วยงาน: </span>
                {job.department}
              </p>
              <p>
                <span className="text-slate-500">อาการ: </span>
                {(job.symptoms || []).join(", ")}
              </p>
              <p>
                <span className="text-slate-500">สถานะ: </span>
                {job.status === "in_progress" ? "กำลังดำเนินการ" : ""}
              </p>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {job.status === "waiting_tech" && (
                <button
                  className="rounded-lg bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white"
                  onClick={() => acceptJob(job.id)}
                >
                  รับงาน
                </button>
              )}
              {job.status === "accepted" && (
                <button
                  className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white"
                  onClick={() => changeStatus(job.id, "in_progress", "เริ่มดำเนินการ")}
                >
                  เริ่มดำเนินการ
                </button>
              )}
              <Link className={btn} to={`/jobs/${job.id}`}>
                บันทึกผลการตรวจสอบ
              </Link>
              <Link className={btn} to={`/jobs/${job.id}#analysis`}>
                วิเคราะห์สาเหตุ
              </Link>
              <Link className={btn} to={`/jobs/${job.id}`}>
                เพิ่มรายละเอียดการซ่อม
              </Link>
              <Link className={btn} to={`/jobs/${job.id}`}>
                เพิ่มอะไหล่
              </Link>
              <Link className={btn} to={`/jobs/${job.id}`}>
                อัปโหลดรูปก่อนซ่อม / หลังซ่อม
              </Link>
              <Link className={btn} to={`/jobs/${job.id}`}>
                เปลี่ยนสถานะ
              </Link>
              {(job.status === "done" || job.status === "pending_confirm") && (
                <button
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                  onClick={() => changeStatus(job.id, "closed", "ปิดงาน")}
                >
                  ปิดงาน
                </button>
              )}
            </div>
          </article>
        ))}
        {myTechJobs.length === 0 && (
          <p className="text-slate-500">ยังไม่มีงานในคิวของคุณ</p>
        )}
      </div>
    </div>
  );
}

const btn =
  "rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50";
