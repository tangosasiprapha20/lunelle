import { useState } from "react";
import { ROLES } from "../data/roles.js";
import { useApp } from "../context/AppStore.jsx";
import { uid } from "../lib/format.js";

export default function UsersAdmin() {
  const { users, saveUsers, master } = useApp();
  const [form, setForm] = useState({
    username: "",
    password: "1234",
    name: "",
    role: "reporter",
    department: master.departments[0] || "",
    position: "",
    phone: "",
  });

  const add = (event) => {
    event.preventDefault();
    if (!form.username || !form.name) return;
    saveUsers([
      ...users,
      { ...form, id: uid("u") },
    ]);
    setForm({ ...form, username: "", name: "", phone: "", position: "" });
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">ผู้ใช้งาน</h1>
      <form onSubmit={add} className="grid gap-3 rounded-2xl border bg-white p-4 shadow-sm md:grid-cols-3">
        <input className={inp} placeholder="ชื่อผู้ใช้" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <input className={inp} placeholder="ชื่อ-นามสกุล" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select className={inp} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          {Object.values(ROLES).map((r) => (
            <option key={r.key} value={r.key}>{r.label}</option>
          ))}
        </select>
        <select className={inp} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
          {master.departments.map((d) => <option key={d}>{d}</option>)}
        </select>
        <input className={inp} placeholder="ตำแหน่ง" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
        <button className="rounded-xl bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white">เพิ่มผู้ใช้</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">ชื่อ</th>
              <th className="px-4 py-3">ชื่อผู้ใช้</th>
              <th className="px-4 py-3">สิทธิ์</th>
              <th className="px-4 py-3">หน่วยงาน</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3">{u.username}</td>
                <td className="px-4 py-3">{ROLES[u.role]?.label}</td>
                <td className="px-4 py-3">{u.department}</td>
                <td className="px-4 py-3">
                  <button
                    className="text-rose-700"
                    onClick={() => saveUsers(users.filter((x) => x.id !== u.id))}
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const inp = "rounded-xl border px-3 py-2 text-sm";
