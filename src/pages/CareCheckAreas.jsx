
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  Building2,
  Edit3,
  MapPin,
  Plus,
  Search,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import { AREA_TYPES } from "../data/careCheck.js";
import { useCareCheck } from "../context/CareCheckContext.js";
import { useAuth } from "../auth/AuthContext.js";

const emptyArea = {
  name: "",
  type: AREA_TYPES[0],
  building: "",
  floor: "",
  details: "",
};

function AreaForm({ area, onSave, onCancel, error }) {
  const [values, setValues] = useState(area ?? emptyArea);

  function update(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function submit(event) {
    event.preventDefault();

    onSave({
      name: values.name.trim(),
      type: values.type,
      building: values.building.trim(),
      floor: values.floor.trim(),
      details: values.details.trim(),
    });
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="area-form-title"
      >
        <div className="modal-heading">
          <div>
            <h2 id="area-form-title">
              {area ? "แก้ไขข้อมูลพื้นที่" : "เพิ่มพื้นที่ใหม่"}
            </h2>
            <p>ระบุข้อมูลพื้นที่สำหรับใช้ในการตรวจสอบ</p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            aria-label="ปิดหน้าต่าง"
          >
            ×
          </button>
        </div>

        <form className="carecheck-form" onSubmit={submit}>
          <label>
            ชื่อพื้นที่ <span>*</span>
            <input
              name="name"
              value={values.name}
              onChange={update}
              placeholder="เช่น ห้องตรวจ 205"
              required
              maxLength={100}
            />
          </label>

          <label>
            ประเภทพื้นที่ <span>*</span>
            <select
              name="type"
              value={values.type}
              onChange={update}
              required
            >
              {AREA_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>

          <div className="form-two-columns">
            <label>
              อาคาร <span>*</span>
              <input
                name="building"
                value={values.building}
                onChange={update}
                placeholder="ชื่ออาคาร"
                required
                maxLength={100}
              />
            </label>

            <label>
              ชั้น <span>*</span>
              <input
                name="floor"
                value={values.floor}
                onChange={update}
                placeholder="เช่น 2 หรือ G"
                required
                maxLength={20}
              />
            </label>
          </div>

          <label>
            รายละเอียดเพิ่มเติม
            <textarea
              name="details"
              value={values.details}
              onChange={update}
              placeholder="ข้อมูลประกอบหรือจุดสังเกตของพื้นที่"
              rows={3}
              maxLength={500}
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="button-secondary"
              onClick={onCancel}
            >
              ยกเลิก
            </button>

            <button type="submit" className="button-primary">
              {area ? "บันทึกการแก้ไข" : "เพิ่มพื้นที่"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function DeleteConfirmModal({ area, onCancel, onConfirm, deleting }) {
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) {
          onCancel();
        }
      }}
    >
      <section
        className="form-modal delete-confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-area-title"
        aria-describedby="delete-area-description"
      >
        <div className="modal-heading">
          <div>
            <h2 id="delete-area-title">ยืนยันการลบพื้นที่</h2>
            <p>โปรดตรวจสอบข้อมูลก่อนดำเนินการ</p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            disabled={deleting}
            aria-label="ปิดหน้าต่าง"
          >
            <X size={19} />
          </button>
        </div>

        <div className="delete-confirm-content">
          <div className="delete-confirm-icon">
            <AlertTriangle size={30} />
          </div>

          <h3>คุณต้องการลบพื้นที่นี้ใช่หรือไม่?</h3>

          <p id="delete-area-description">
            พื้นที่ <strong>“{area.name}”</strong>
          </p>

          <p className="delete-confirm-warning">
            การลบพื้นที่จะปิดใช้งานพื้นที่ และไม่สามารถนำพื้นที่กลับมาใช้งาน
            ผ่านรายการเดิมได้ ประวัติการตรวจสอบเดิมจะยังคงอยู่
          </p>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="button-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            ยกเลิก
          </button>

          <button
            type="button"
            className="button-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            <Trash2 size={16} />
            {deleting ? "กำลังลบ..." : "ยืนยันการลบ"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default function CareCheckAreas() {
  const { areas, addArea, updateArea, deleteArea } = useCareCheck();
  const { user } = useAuth();

  const canManage = user?.role === "admin";

  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") ?? "";

  const [typeFilter, setTypeFilter] = useState("ทั้งหมด");
  const [editing, setEditing] = useState(null);
  const [deletingArea, setDeletingArea] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");

  const filteredAreas = useMemo(
    () =>
      areas.filter((area) => {
        const query = search.trim().toLocaleLowerCase("th");

        const matchesQuery =
          !query ||
          [
            area.name,
            area.building,
            area.floor,
            area.details,
            area.type,
          ].some((value) =>
            String(value ?? "").toLocaleLowerCase("th").includes(query)
          );

        return (
          matchesQuery &&
          (typeFilter === "ทั้งหมด" || area.type === typeFilter)
        );
      }),
    [areas, search, typeFilter]
  );

  async function saveArea(values) {
    setFormError("");

    try {
      if (editing.area) {
        await updateArea(editing.area.id, values);
      } else {
        await addArea(values);
      }

      setEditing(null);
    } catch (error) {
      setFormError(`บันทึกข้อมูลไม่สำเร็จ: ${error.message}`);
    }
  }

  async function removeArea() {
    if (!deletingArea || isDeleting) return;

    setIsDeleting(true);
    setPageError("");

    try {
      await deleteArea(deletingArea.id);
      setDeletingArea(null);
    } catch (error) {
      setPageError(`ลบพื้นที่ไม่สำเร็จ: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="carecheck-page">
      <div className="carecheck-page-heading">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> ข้อมูลพื้นที่
          </div>
          <h1>จัดการพื้นที่</h1>
          <p>เพิ่ม แก้ไข และจัดระเบียบพื้นที่สำหรับการตรวจสอบ</p>
        </div>

        {canManage && (
          <button
            className="button-primary"
            onClick={() => {
              setFormError("");
              setEditing({ area: null });
            }}
          >
            <Plus size={17} /> เพิ่มพื้นที่
          </button>
        )}
      </div>

      <div className="sample-inline-note">
        ข้อมูลพื้นที่ดึงจาก CareCheck Backend ·
        ข้อมูลในระบบพัฒนานี้เป็นข้อมูลจำลองและไม่มีข้อมูลผู้ป่วย
      </div>

      <section className="management-card">
        <div className="management-toolbar">
          <label className="management-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) =>
                setSearchParams(
                  event.target.value ? { q: event.target.value } : {},
                  { replace: true }
                )
              }
              placeholder="ค้นหาชื่อพื้นที่ อาคาร หรือรายละเอียด"
              aria-label="ค้นหาพื้นที่"
            />
          </label>

          <label className="filter-select-label">
            ประเภทพื้นที่
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              aria-label="กรองตามประเภทพื้นที่"
            >
              <option>ทั้งหมด</option>
              {AREA_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>

          <span className="result-count">
            {filteredAreas.length} พื้นที่
          </span>
        </div>

        {pageError && (
          <p className="form-error page-error" role="alert">
            {pageError}
          </p>
        )}

        {filteredAreas.length === 0 ? (
          <div className="empty-state">
            <Building2 size={26} />
            <strong>ไม่พบพื้นที่</strong>
            <span>ลองเปลี่ยนคำค้นหาหรือตัวกรอง</span>
          </div>
        ) : (
          <div className="area-table-wrap">
            <table className="data-table area-table">
              <thead>
                <tr>
                  <th>ชื่อพื้นที่</th>
                  <th>ประเภท</th>
                  <th>อาคาร / ชั้น</th>
                  <th>รายละเอียด</th>
                  {canManage && <th>การจัดการ</th>}
                </tr>
              </thead>

              <tbody>
                {filteredAreas.map((area) => (
                  <tr key={area.id}>
                    <td>
                      <div className="table-main-cell">
                        <span className="table-icon">
                          <MapPin size={16} />
                        </span>
                        <strong>{area.name}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="area-type-tag">{area.type}</span>
                    </td>

                    <td>
                      <span className="table-building">
                        <Building2 size={14} />
                        {area.building}
                      </span>
                      <small className="table-floor">
                        ชั้น {area.floor}
                      </small>
                    </td>

                    <td className="area-details">
                      {area.details || "—"}
                    </td>

                    {canManage && (
                      <td>
                        <div className="table-actions">
                          <button
                            className="action-button"
                            aria-label={`แก้ไข ${area.name}`}
                            onClick={() => {
                              setFormError("");
                              setEditing({
                                area: {
                                  ...area,
                                  details: area.details ?? "",
                                },
                              });
                            }}
                          >
                            <Edit3 size={15} />
                          </button>

                          <button
                            className="action-button danger"
                            aria-label={`ลบ ${area.name}`}
                            onClick={() => {
                              setPageError("");
                              setDeletingArea(area);
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="page-footnote">
        <UsersRound size={14} />
        การลบพื้นที่จะปิดใช้งานและเก็บประวัติการตรวจสอบเดิมไว้
      </p>

      {editing && (
        <AreaForm
          area={editing.area}
          onSave={saveArea}
          onCancel={() => setEditing(null)}
          error={formError}
        />
      )}

      {deletingArea && (
        <DeleteConfirmModal
          area={deletingArea}
          onCancel={() => {
            if (!isDeleting) setDeletingArea(null);
          }}
          onConfirm={removeArea}
          deleting={isDeleting}
        />
      )}
    </div>
  );
}
