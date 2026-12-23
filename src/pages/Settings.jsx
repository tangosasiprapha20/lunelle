import { useApp } from "../context/AppStore.jsx";

export default function SettingsPage() {
  const { master, saveMaster } = useApp();

  const patchSla = (key, value) => {
    saveMaster({
      ...master,
      slaHours: { ...master.slaHours, [key]: Number(value) || 0 },
    });
  };

  return (
    <div className="max-w-xl space-y-5">
      <h1 className="text-2xl font-bold">ตั้งค่า</h1>
      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <label className="block text-sm">
          ชื่อโรงพยาบาล
          <input
            className="mt-1 w-full rounded-xl border px-3 py-2"
            defaultValue={master.hospitalName}
            onBlur={(e) => saveMaster({ ...master, hospitalName: e.target.value })}
          />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(master.slaHours || {}).map(([key, hours]) => (
            <label key={key} className="text-sm">
              SLA {key} (ชั่วโมง)
              <input
                type="number"
                className="mt-1 w-full rounded-xl border px-3 py-2"
                defaultValue={hours}
                onBlur={(e) => patchSla(key, e.target.value)}
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
