import { useState } from "react";
import { useApp } from "../context/AppStore.jsx";

export default function MasterData() {
  const { master, saveMaster } = useApp();
  const [dept, setDept] = useState("");
  const [cat, setCat] = useState("");
  const [dev, setDev] = useState("");

  const add = (field, value, clear) => {
    const v = value.trim();
    if (!v || master[field].includes(v)) return;
    saveMaster({ ...master, [field]: [...master[field], v] });
    clear("");
  };

  const remove = (field, value) => {
    saveMaster({ ...master, [field]: master[field].filter((x) => x !== value) });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">จัดการข้อมูล</h1>
      <ListBlock
        title="หน่วยงาน"
        items={master.departments}
        value={dept}
        onChange={setDept}
        onAdd={() => add("departments", dept, setDept)}
        onRemove={(v) => remove("departments", v)}
      />
      <ListBlock
        title="หมวดงาน"
        items={master.categories}
        value={cat}
        onChange={setCat}
        onAdd={() => add("categories", cat, setCat)}
        onRemove={(v) => remove("categories", v)}
      />
      <ListBlock
        title="ประเภทอุปกรณ์"
        items={master.deviceTypes}
        value={dev}
        onChange={setDev}
        onAdd={() => add("deviceTypes", dev, setDev)}
        onRemove={(v) => remove("deviceTypes", v)}
      />
    </div>
  );
}

function ListBlock({ title, items, value, onChange, onAdd, onRemove }) {
  return (
    <section className="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="mb-3 font-semibold">{title}</h2>
      <div className="mb-3 flex gap-2">
        <input className="flex-1 rounded-xl border px-3 py-2 text-sm" value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" className="rounded-xl bg-[#1d4ed8] px-4 py-2 text-sm text-white" onClick={onAdd}>
          เพิ่ม
        </button>
      </div>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm">
            {item}
            <button type="button" className="text-rose-600" onClick={() => onRemove(item)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
