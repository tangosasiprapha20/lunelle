import { useState } from "react";
import { Hospital, LockKeyhole } from "lucide-react";
import { APP_NAME, HOSPITAL_NAME } from "../data/constants.js";
import { useApp } from "../context/AppStore.jsx";

export default function Login() {
  const { login } = useApp();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    if (!name.trim() || !password) {
      setError("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน");
      return;
    }
    const ok = login(name.trim(), password);
    if (!ok) setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0f5f73] text-white">
          <Hospital className="h-7 w-7" />
        </div>
        <p className="text-center text-sm font-medium text-[#0f5f73]">
          {HOSPITAL_NAME}
        </p>
        <h1 className="mt-1 text-center text-2xl font-bold text-slate-900">
          {APP_NAME}
        </h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          สำหรับบุคลากรทางการแพทย์และเจ้าหน้าที่โรงพยาบาล
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              ชื่อผู้ใช้
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              placeholder="admin / tech / user"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              รหัสผ่าน
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              placeholder="รหัสผ่าน"
            />
          </label>
          {error && <p className="text-sm text-rose-700">{error}</p>}
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f5f73] py-3 text-sm font-semibold text-white hover:bg-[#0a3d4c]"
          >
            <LockKeyhole className="h-4 w-4" />
            เข้าสู่ระบบ
          </button>
          <div className="rounded-xl bg-slate-50 px-3 py-3 text-xs leading-relaxed text-slate-500">
            <p>ทดลองใช้ (รหัสผ่าน 1234)</p>
            <p>admin = ผู้ดูแลระบบ</p>
            <p>tech = ช่าง (นายสมชาย ใจดี)</p>
            <p>user = ผู้แจ้งซ่อม (งานเวชระเบียน)</p>
          </div>
        </form>
      </div>
    </div>
  );
}
