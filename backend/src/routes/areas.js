import { Router } from "express";
import { pool } from "../db.js";
import { asyncRoute, HttpError } from "../errors.js";
import { requireAuth, requireChangedPassword, requireRoles } from "../security.js";

const AREA_TYPES = ["ห้องตรวจ", "ห้องพักเจ้าหน้าที่", "ห้องประชุม", "ห้องน้ำ", "พื้นที่ส่วนกลาง"];
const router = Router();
router.use(requireAuth, requireChangedPassword);

function validateArea(body, partial = false) {
  const result = {};
  for (const [field, max] of [["name", 150], ["building", 120], ["floor", 30], ["details", 1000]]) {
    if (partial && body[field] === undefined) continue;
    const value = body[field] ?? "";
    if (field === "details" && !value) {
      result[field] = null;
      continue;
    }
    if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
      throw new HttpError(400, `ข้อมูล ${field} ไม่ถูกต้อง`, "INVALID_AREA");
    }
    result[field] = value.trim();
  }
  if (!partial || body.type !== undefined) {
    if (!AREA_TYPES.includes(body.type)) throw new HttpError(400, "ประเภทพื้นที่ไม่ถูกต้อง", "INVALID_AREA_TYPE");
    result.type = body.type;
  }
  return result;
}

router.get("/", asyncRoute(async (req, res) => {
  const clauses = ["a.is_active = TRUE", "a.deleted_at IS NULL"];
  const values = [];
  if (typeof req.query.type === "string" && req.query.type !== "ทั้งหมด") {
    if (!AREA_TYPES.includes(req.query.type)) throw new HttpError(400, "ประเภทพื้นที่ไม่ถูกต้อง", "INVALID_AREA_TYPE");
    clauses.push("a.type = ?");
    values.push(req.query.type);
  }
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    clauses.push("(a.name LIKE ? OR a.building LIKE ? OR a.floor LIKE ? OR a.details LIKE ?)");
    const query = `%${req.query.q.trim()}%`;
    values.push(query, query, query, query);
  }
  if (req.auth.role === "inspector") {
    clauses.push("EXISTS (SELECT 1 FROM user_area_assignments ua WHERE ua.user_id = ? AND ua.area_id = a.id)");
    values.push(req.auth.id);
  }
  const [rows] = await pool.execute(
    `SELECT a.id, a.name, a.type, a.building, a.floor, a.details, a.created_at, a.updated_at
       FROM areas a
      WHERE ${clauses.join(" AND ")}
      ORDER BY a.building, a.floor, a.name`,
    values
  );
  res.json({ areas: rows.map((area) => ({ ...area, id: String(area.id) })) });
}));

router.get("/:areaId", asyncRoute(async (req, res) => {
  const areaId = String(req.params.areaId);
  if (!/^\d+$/.test(areaId)) throw new HttpError(400, "รหัสพื้นที่ไม่ถูกต้อง", "INVALID_AREA_ID");
  const values = [areaId];
  let assignedClause = "";
  if (req.auth.role === "inspector") {
    assignedClause = "AND EXISTS (SELECT 1 FROM user_area_assignments ua WHERE ua.user_id = ? AND ua.area_id = a.id)";
    values.push(req.auth.id);
  }
  const [rows] = await pool.execute(
    `SELECT a.id, a.name, a.type, a.building, a.floor, a.details
       FROM areas a
      WHERE a.id = ? AND a.is_active = TRUE AND a.deleted_at IS NULL ${assignedClause}
      LIMIT 1`,
    values
  );
  if (!rows.length) throw new HttpError(404, "ไม่พบพื้นที่หรือไม่มีสิทธิ์เข้าถึง", "AREA_NOT_FOUND");
  res.json({ area: { ...rows[0], id: String(rows[0].id) } });
}));

router.post("/", requireRoles("admin"), asyncRoute(async (req, res) => {
  const area = validateArea(req.body ?? {});
  const [result] = await pool.execute(
    `INSERT INTO areas (name, type, building, floor, details, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [area.name, area.type, area.building, area.floor, area.details, req.auth.id]
  );
  res.status(201).json({ area: { id: String(result.insertId), ...area } });
}));

router.put("/:areaId", requireRoles("admin"), asyncRoute(async (req, res) => {
  const areaId = String(req.params.areaId);
  if (!/^\d+$/.test(areaId)) throw new HttpError(400, "รหัสพื้นที่ไม่ถูกต้อง", "INVALID_AREA_ID");
  const area = validateArea(req.body ?? {});
  const [result] = await pool.execute(
    `UPDATE areas SET name = ?, type = ?, building = ?, floor = ?, details = ?, updated_at = UTC_TIMESTAMP()
      WHERE id = ? AND is_active = TRUE AND deleted_at IS NULL`,
    [area.name, area.type, area.building, area.floor, area.details, areaId]
  );
  if (!result.affectedRows) throw new HttpError(404, "ไม่พบพื้นที่", "AREA_NOT_FOUND");
  res.json({ area: { id: areaId, ...area } });
}));

router.delete("/:areaId", requireRoles("admin"), asyncRoute(async (req, res) => {
  const areaId = String(req.params.areaId);
  if (!/^\d+$/.test(areaId)) throw new HttpError(400, "รหัสพื้นที่ไม่ถูกต้อง", "INVALID_AREA_ID");
  const [result] = await pool.execute(
    "UPDATE areas SET is_active = FALSE, deleted_at = UTC_TIMESTAMP() WHERE id = ? AND deleted_at IS NULL",
    [areaId]
  );
  if (!result.affectedRows) throw new HttpError(404, "ไม่พบพื้นที่", "AREA_NOT_FOUND");
  res.status(204).end();
}));

export default router;
