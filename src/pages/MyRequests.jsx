import { Link } from "react-router-dom";
import { StatusBadge } from "../components/Badges.jsx";
import { useApp } from "../context/AppStore.jsx";
import { formatDateTime } from "../lib/format.js";

export default function MyRequests() {
  const { visibleJobs, confirmJob } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">งานของฉัน</h1>
        <p className="text-sm text-slate-500">ประวัติการแจ้งซ่อมและติดตามสถานะของท่าน</p>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">เลขที่งาน</th>
              <th className="px-4 py-3">วันที่แจ้ง</th>
              <th className="px-4 py-3">อุปกรณ์</th>
              <th className="px-4 py-3">สถานะ</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {visibleJobs.map((job) => (
              <tr key={job.id} className="border-t">
                <td className="px-4 py-3 font-semibold">{job.id}</td>
                <td className="px-4 py-3">{formatDateTime(job.reportedAt)}</td>
                <td className="px-4 py-3">{job.deviceType}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={job.status} />
                </td>
                <td className="px-4 py-3">
                  <Link className="mr-2 text-[#1d4ed8]" to={`/jobs/${job.id}`}>
                    ติดตามสถานะ
                  </Link>
                  {job.status === "pending_confirm" && (
                    <button
                      className="rounded-lg bg-emerald-700 px-3 py-1 text-xs text-white"
                      onClick={() => confirmJob(job.id, "หน่วยงานยืนยันการใช้งาน")}
                    >
                      ยืนยันการซ่อมเสร็จ
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
