import { Plus, Trash2 } from "lucide-react";
import { URGENCY, URGENCY_ORDER } from "../data/constants.js";
import { urgencyMeta } from "../data/analysis.js";

export default function AnalysisPanel({
  analysis,
  onChange,
  editable = false,
  title = "วิเคราะห์สาเหตุเบื้องต้น",
}) {
  if (!analysis) return null;
  const urg = urgencyMeta(analysis.urgency);

  const patch = (partial) => onChange?.({ ...analysis, ...partial });

  const updateList = (field, index, value) => {
    const next = [...(analysis[field] || [])];
    next[index] = value;
    patch({ [field]: next });
  };

  const addItem = (field) => {
    patch({ [field]: [...(analysis[field] || []), ""] });
  };

  const removeItem = (field, index) => {
    patch({ [field]: (analysis[field] || []).filter((_, i) => i !== index) });
  };

  return (
    <section className="rounded-2xl border border-[#b7d5dc] bg-[#f4fbfc] p-5 shadow-sm md:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0f5f73]">
            ระบบวิเคราะห์อาการเสีย
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">{title}</h2>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${urg.bg} ${urg.text}`}
        >
          ความเร่งด่วน: {urg.label}
        </span>
      </div>

      <div className="space-y-4 text-sm">
        <Block label="อาการที่แจ้ง">
          <p className="rounded-xl bg-white px-3 py-2.5 text-slate-800 ring-1 ring-slate-200">
            {analysis.symptomLabel || "-"}
          </p>
        </Block>

        {editable ? (
          <label className="block">
            <span className="mb-1.5 block font-medium text-slate-700">
              ระดับความเร่งด่วน
            </span>
            <select
              value={analysis.urgency}
              onChange={(e) => patch({ urgency: e.target.value })}
              className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2.5"
            >
              {URGENCY_ORDER.map((key) => (
                <option key={key} value={key}>
                  {URGENCY[key].label}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <EditableList
          label="สาเหตุที่เป็นไปได้"
          field="causes"
          items={analysis.causes}
          editable={editable}
          numbered
          onChangeItem={updateList}
          onAdd={addItem}
          onRemove={removeItem}
        />
        <EditableList
          label="แนวทางตรวจสอบเบื้องต้น"
          field="checks"
          items={analysis.checks}
          editable={editable}
          onChangeItem={updateList}
          onAdd={addItem}
          onRemove={removeItem}
        />
        <EditableList
          label="แนวทางแก้ไขที่แนะนำ"
          field="fixes"
          items={analysis.fixes}
          editable={editable}
          onChangeItem={updateList}
          onAdd={addItem}
          onRemove={removeItem}
        />

        {editable ? (
          <label className="block">
            <span className="mb-1.5 block font-medium text-slate-700">
              บันทึกเพิ่มเติมของช่าง
            </span>
            <textarea
              value={analysis.technicianNote || ""}
              onChange={(e) => patch({ technicianNote: e.target.value })}
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"
              placeholder="ช่างสามารถแก้ไขหรือเพิ่มผลการวิเคราะห์ เช่น สาเหตุจริงที่พบหน้างาน"
            />
          </label>
        ) : analysis.technicianNote ? (
          <Block label="บันทึกเพิ่มเติมของช่าง">
            <p className="whitespace-pre-wrap rounded-xl bg-white px-3 py-2.5 ring-1 ring-slate-200">
              {analysis.technicianNote}
            </p>
          </Block>
        ) : null}
      </div>
    </section>
  );
}

function Block({ label, children }) {
  return (
    <div>
      <p className="mb-1.5 font-medium text-slate-700">{label}</p>
      {children}
    </div>
  );
}

function EditableList({
  label,
  field,
  items = [],
  editable,
  numbered,
  onChangeItem,
  onAdd,
  onRemove,
}) {
  return (
    <Block label={label}>
      {editable ? (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li key={`${field}-${index}`} className="flex gap-2">
              <span className="mt-2 w-6 shrink-0 text-slate-400">
                {numbered ? `${index + 1}.` : "•"}
              </span>
              <input
                value={item}
                onChange={(e) => onChangeItem(field, index, e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
              />
              <button
                type="button"
                onClick={() => onRemove(field, index)}
                className="rounded-xl border border-slate-200 bg-white px-2 text-slate-500 hover:text-rose-700"
                aria-label="ลบรายการ"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => onAdd(field)}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#0f5f73]"
            >
              <Plus className="h-4 w-4" />
              เพิ่มรายการ
            </button>
          </li>
        </ul>
      ) : (
        <ol className={numbered ? "list-decimal space-y-1 pl-5" : "list-disc space-y-1 pl-5"}>
          {items.filter(Boolean).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      )}
    </Block>
  );
}
