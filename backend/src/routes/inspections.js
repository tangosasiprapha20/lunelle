import { Router } from "express";
import multer from "multer";
import { createHash } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { pool } from "../db.js";
import { asyncRoute, HttpError } from "../errors.js";
import { createOpaqueToken, newStoredFilename, requireAuth, requireChangedPassword, requireRoles } from "../security.js";

const router = Router();
const imageMimes = new Set(["image/jpeg", "image/png", "image/webp"]);
const imageExtensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxImageBytes, files: 3, fields: 2, fieldSize: 64 * 1024 },
  fileFilter(_req, file, callback) {
    if (!imageMimes.has(file.mimetype)) return callback(new HttpError(415, "รองรับเฉพาะไฟล์ JPG, PNG หรือ WEBP", "IMAGE_TYPE_NOT_ALLOWED"));
    callback(null, true);
  },
});
router.use(requireAuth, requireChangedPassword);

function isValidImageSignature(file) {
  const buffer = file.buffer;
  if (file.mimetype === "image/jpeg") return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (file.mimetype === "image/png") return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (file.mimetype === "image/webp") return buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  return false;
}

function parseInspection(body) {
  let data;
  try {
    data = typeof body.inspection === "string" ? JSON.parse(body.inspection) : body.inspection;
  } catch {
    throw new HttpError(400, "ข้อมูลการตรวจสอบมีรูปแบบไม่ถูกต้อง", "INVALID_INSPECTION_JSON");
  }
  if (!data || !/^\d+$/.test(String(data.areaId)) || !data.answers || typeof data.answers !== "object" || Array.isArray(data.answers)) {
    throw new HttpError(400, "กรุณาระบุพื้นที่และผล Checklist", "INVALID_INSPECTION");
  }
  if (typeof data.note !== "undefined" && (typeof data.note !== "string" || data.note.length > 5000)) {
    throw new HttpError(400, "หมายเหตุมีความยาวไม่ถูกต้อง", "INVALID_INSPECTION_NOTE");
  }
  return { areaId: String(data.areaId), answers: data.answers, note: data.note?.trim() ?? "" };
}

function resultStatus(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "should_improve";
  return "must_improve";
}

function validateDate(value, label) {
  if (value === undefined) return null;
  const parsed = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00Z`)
    : null;
  if (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new HttpError(400, `รูปแบบ${label}ไม่ถูกต้อง`, "INVALID_DATE_FILTER");
  }
  return value;
}

router.get("/", asyncRoute(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
  const offset = (page - 1) * limit;
  const clauses = ["1 = 1"];
  const values = [];
  const from = validateDate(req.query.from, "วันที่เริ่มต้น");
  const to = validateDate(req.query.to, "วันที่สิ้นสุด");
  if (from) { clauses.push("i.inspected_at >= ?"); values.push(`${from} 00:00:00`); }
  if (to) { clauses.push("i.inspected_at < DATE_ADD(?, INTERVAL 1 DAY)"); values.push(`${to} 00:00:00`); }
  if (req.query.areaId !== undefined) {
    if (!/^\d+$/.test(String(req.query.areaId))) throw new HttpError(400, "รหัสพื้นที่ไม่ถูกต้อง", "INVALID_AREA_ID");
    clauses.push("i.area_id = ?");
    values.push(String(req.query.areaId));
  }
  if (req.query.status !== undefined) {
    if (!["ready", "should_improve", "must_improve"].includes(req.query.status)) throw new HttpError(400, "สถานะไม่ถูกต้อง", "INVALID_INSPECTION_STATUS");
    clauses.push("i.status = ?");
    values.push(req.query.status);
  }
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    if (req.query.q.trim().length > 120) throw new HttpError(400, "คำค้นหายาวเกินกำหนด", "SEARCH_QUERY_TOO_LONG");
    const query = `%${req.query.q.trim()}%`;
    clauses.push("(a.name LIKE ? OR a.building LIKE ? OR u.full_name LIKE ?)");
    values.push(query, query, query);
  }
  if (req.auth.role === "inspector") {
    clauses.push("i.inspector_id = ?");
    values.push(req.auth.id);
  }
  const where = clauses.join(" AND ");
  const [rows] = await pool.execute(
    `SELECT i.id, i.area_id, a.name AS area_name, a.building, a.floor,
            i.inspector_id, u.full_name AS inspector_name, i.readiness_score,
            i.status, i.has_critical_safety_failure, i.inspected_at, i.note,
            (SELECT COUNT(*) FROM inspection_images im WHERE im.inspection_id = i.id) AS image_count
       FROM inspections i
       JOIN areas a ON a.id = i.area_id
       JOIN users u ON u.id = i.inspector_id
      WHERE ${where}
      ORDER BY i.inspected_at DESC, i.id DESC
      LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
       FROM inspections i
       JOIN areas a ON a.id = i.area_id
       JOIN users u ON u.id = i.inspector_id
      WHERE ${clauses.join(" AND ")}`,
    values
  );
  res.json({
    inspections: rows.map((row) => ({
      id: String(row.id),
      areaId: String(row.area_id),
      areaName: row.area_name,
      building: row.building,
      floor: row.floor,
      inspectorId: String(row.inspector_id),
      inspector: row.inspector_name,
      score: Number(row.readiness_score),
      status: row.status,
      hasCriticalSafetyFailure: Boolean(row.has_critical_safety_failure),
      createdAt: row.inspected_at,
      note: row.note,
      imageCount: Number(row.image_count),
    })),
    pagination: { page, limit, total: Number(countRows[0].total) },
  });
}));

router.post("/", requireRoles("admin", "inspector"), upload.array("images", 3), asyncRoute(async (req, res) => {
  const data = parseInspection(req.body ?? {});
  const files = req.files ?? [];
  if (files.some((file) => !isValidImageSignature(file))) {
    throw new HttpError(415, "เนื้อหาไฟล์ไม่ตรงกับชนิดรูปภาพที่ระบุ", "IMAGE_SIGNATURE_INVALID");
  }
  if (req.auth.role === "inspector" && !req.auth.assignedAreaIds.includes(data.areaId)) {
    throw new HttpError(403, "ไม่มีสิทธิ์ตรวจสอบพื้นที่นี้", "AREA_FORBIDDEN");
  }

  const connection = await pool.getConnection();
  const savedPaths = [];
  try {
    await connection.beginTransaction();
    const [areas] = await connection.execute(
      "SELECT id FROM areas WHERE id = ? AND is_active = TRUE AND deleted_at IS NULL FOR UPDATE",
      [data.areaId]
    );
    if (!areas.length) throw new HttpError(404, "ไม่พบพื้นที่ที่เปิดใช้งาน", "AREA_NOT_FOUND");
    const [items] = await connection.execute(
      `SELECT i.id, i.code, i.label, i.is_critical_safety,
              c.code AS category_code, c.name AS category_name
         FROM checklist_items i
         JOIN checklist_categories c ON c.id = i.category_id
        WHERE i.is_active = TRUE AND c.is_active = TRUE
        ORDER BY c.sort_order, i.sort_order`
    );
    if (!items.length) throw new HttpError(409, "ยังไม่มี Checklist ที่เปิดใช้งาน", "CHECKLIST_EMPTY");
    const itemByCode = new Map(items.map((item) => [item.code, item]));
    const answerCodes = Object.keys(data.answers);
    if (answerCodes.length !== items.length || items.some((item) => !Object.hasOwn(data.answers, item.code))) {
      throw new HttpError(400, "กรุณาตอบ Checklist ให้ครบทุกข้อ", "CHECKLIST_INCOMPLETE");
    }
    for (const [code, status] of Object.entries(data.answers)) {
      if (!itemByCode.has(code) || !["pass", "fail", "na"].includes(status)) {
        throw new HttpError(400, "พบผล Checklist ที่ไม่ถูกต้อง", "INVALID_CHECKLIST_RESULT");
      }
    }
    const checked = items.filter((item) => data.answers[item.code] !== "na");
    const passed = checked.filter((item) => data.answers[item.code] === "pass").length;
    const score = checked.length ? Math.round((passed / checked.length) * 100) : 0;
    const hasCriticalFailure = items.some((item) => item.is_critical_safety && data.answers[item.code] === "fail");
    const [result] = await connection.execute(
      `INSERT INTO inspections (area_id, inspector_id, readiness_score, status,
                               has_critical_safety_failure, note, inspected_at)
       VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())`,
      [data.areaId, req.auth.id, score, resultStatus(score), hasCriticalFailure, data.note || null]
    );
    for (const item of items) {
      await connection.execute(
        `INSERT INTO inspection_results
           (inspection_id, checklist_item_id, checklist_item_code_snapshot, checklist_item_label_snapshot,
            category_code_snapshot, category_name_snapshot, is_critical_safety_snapshot, result)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [result.insertId, item.id, item.code, item.label, item.category_code, item.category_name, item.is_critical_safety, data.answers[item.code]]
      );
    }
    await mkdir(config.uploadDirectory, { recursive: true });
    const imageMetadata = [];
    for (const file of files) {
      const storedName = `${newStoredFilename()}${imageExtensions[file.mimetype]}`;
      const filePath = path.join(config.uploadDirectory, storedName);
      await writeFile(filePath, file.buffer, { flag: "wx" });
      savedPaths.push(filePath);
      const sha256 = createHash("sha256").update(file.buffer).digest("hex");
      const safeOriginalName = path.basename(file.originalname).slice(0, 255);
      const [imageResult] = await connection.execute(
        `INSERT INTO inspection_images
           (inspection_id, stored_name, original_name, mime_type, byte_size, sha256)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [result.insertId, storedName, safeOriginalName, file.mimetype, file.size, sha256]
      );
      imageMetadata.push({ id: String(imageResult.insertId), name: safeOriginalName, mimeType: file.mimetype });
    }
    await connection.commit();
    res.status(201).json({
      inspection: {
        id: String(result.insertId),
        areaId: data.areaId,
        score,
        status: resultStatus(score),
        hasCriticalSafetyFailure: hasCriticalFailure,
        images: imageMetadata,
      },
    });
  } catch (error) {
    await connection.rollback();
    await Promise.all(savedPaths.map((filePath) => unlink(filePath).catch((unlinkError) => {
      console.error("Could not remove uncommitted inspection image", unlinkError);
    })));
    throw error;
  } finally {
    connection.release();
  }
}));

router.get("/:inspectionId", asyncRoute(async (req, res) => {
  const id = String(req.params.inspectionId);
  if (!/^\d+$/.test(id)) throw new HttpError(400, "รหัสการตรวจสอบไม่ถูกต้อง", "INVALID_INSPECTION_ID");
  const values = [id];
  const ownerClause = req.auth.role === "inspector" ? "AND i.inspector_id = ?" : "";
  if (ownerClause) values.push(req.auth.id);
  const [rows] = await pool.execute(
    `SELECT i.id, i.area_id, a.name AS area_name, a.type AS area_type, a.building, a.floor,
            i.inspector_id, u.full_name AS inspector_name, i.readiness_score, i.status,
            i.has_critical_safety_failure, i.note, i.inspected_at
       FROM inspections i
       JOIN areas a ON a.id = i.area_id
       JOIN users u ON u.id = i.inspector_id
      WHERE i.id = ? ${ownerClause}
      LIMIT 1`,
    values
  );
  if (!rows.length) throw new HttpError(404, "ไม่พบประวัติหรือไม่มีสิทธิ์เข้าถึง", "INSPECTION_NOT_FOUND");
  const [results] = await pool.execute(
    `SELECT r.category_code_snapshot AS category_code, r.category_name_snapshot AS category_name,
            r.checklist_item_code_snapshot AS item_code, r.checklist_item_label_snapshot AS label,
            r.is_critical_safety_snapshot AS is_critical_safety, r.result, r.note
       FROM inspection_results r
       JOIN checklist_items item ON item.id = r.checklist_item_id
       JOIN checklist_categories c ON c.id = item.category_id
      WHERE r.inspection_id = ?
      ORDER BY c.sort_order, item.sort_order`,
    [id]
  );
  const [images] = await pool.execute(
    "SELECT id, original_name, mime_type, byte_size FROM inspection_images WHERE inspection_id = ? ORDER BY id",
    [id]
  );
  const inspection = rows[0];
  res.json({
    inspection: {
      id: String(inspection.id),
      areaId: String(inspection.area_id),
      areaName: inspection.area_name,
      areaType: inspection.area_type,
      building: inspection.building,
      floor: inspection.floor,
      inspectorId: String(inspection.inspector_id),
      inspector: inspection.inspector_name,
      score: Number(inspection.readiness_score),
      status: inspection.status,
      hasCriticalSafetyFailure: Boolean(inspection.has_critical_safety_failure),
      note: inspection.note,
      createdAt: inspection.inspected_at,
      results: results.map((item) => ({
        categoryCode: item.category_code,
        category: item.category_name,
        code: item.item_code,
        label: item.label,
        result: item.result,
        note: item.note,
        criticalSafety: Boolean(item.is_critical_safety),
      })),
      images: images.map((image) => ({
        id: String(image.id),
        name: image.original_name,
        mimeType: image.mime_type,
        byteSize: image.byte_size,
        url: `/api/v1/inspections/images/${image.id}`,
      })),
    },
  });
}));

router.get("/images/:imageId", asyncRoute(async (req, res, next) => {
  const id = String(req.params.imageId);
  if (!/^\d+$/.test(id)) throw new HttpError(400, "รหัสรูปภาพไม่ถูกต้อง", "INVALID_IMAGE_ID");
  const values = [id];
  const ownerClause = req.auth.role === "inspector" ? "AND i.inspector_id = ?" : "";
  if (ownerClause) values.push(req.auth.id);
  const [rows] = await pool.execute(
    `SELECT im.stored_name, im.mime_type
       FROM inspection_images im
       JOIN inspections i ON i.id = im.inspection_id
      WHERE im.id = ? ${ownerClause}
      LIMIT 1`,
    values
  );
  if (!rows.length) throw new HttpError(404, "ไม่พบรูปภาพหรือไม่มีสิทธิ์เข้าถึง", "IMAGE_NOT_FOUND");
  const filePath = path.join(config.uploadDirectory, path.basename(rows[0].stored_name));
  res.setHeader("Content-Disposition", "inline");
  res.type(rows[0].mime_type);
  res.sendFile(filePath, (error) => { if (error) next(error); });
}));

export default router;
