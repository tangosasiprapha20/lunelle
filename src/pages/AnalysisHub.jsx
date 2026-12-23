import { Link } from "react-router-dom";
import AnalysisPanel from "../components/AnalysisPanel.jsx";
import { useApp } from "../context/AppStore.jsx";

export default function AnalysisHub() {
  const { jobs, saveJobFields } = useApp();
  const openJobs = jobs.filter(
    (j) => !["closed", "cancelled"].includes(j.status)
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">วิเคราะห์สาเหตุ</h1>
        <p className="text-sm text-slate-500">
          ช่างสามารถแก้ไขหรือเพิ่มเติมผลการวิเคราะห์ของแต่ละงานได้
        </p>
      </div>
      {openJobs.map((job) => (
        <div key={job.id} className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">
              {job.id} · {job.deviceType} · {job.department}
            </h2>
            <Link to={`/jobs/${job.id}`} className="text-sm text-[#1d4ed8]">
              เปิดงาน
            </Link>
          </div>
          <AnalysisPanel
            analysis={job.analysis}
            editable
            onChange={(analysis) =>
              saveJobFields(job.id, { analysis }, "ปรับปรุงการวิเคราะห์สาเหตุ")
            }
          />
        </div>
      ))}
    </div>
  );
}
