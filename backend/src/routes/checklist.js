import { Router } from "express";
import { pool } from "../db.js";
import { asyncRoute, HttpError } from "../errors.js";
import { requireAuth, requireChangedPassword, requireRoles } from "../security.js";

const router = Router();
router.use(requireAuth, requireChangedPassword);

router.get("/", asyncRoute(async (req, res) => {
  const activeItemsOnly = req.auth.role === "admin" ? "" : "AND i.is_active = TRUE";
  const [rows] = await pool.execute(
    `SELECT c.id AS category_id, c.code AS category_code, c.name AS category_name, c.sort_order AS category_order,
            i.id AS item_id, i.code AS item_code, i.label AS item_label,
            i.is_critical_safety, i.is_active AS item_active, i.sort_order AS item_order
       FROM checklist_categories c
       LEFT JOIN checklist_items i ON i.category_id = c.id ${activeItemsOnly}
      WHERE c.is_active = TRUE
      ORDER BY c.sort_order, i.sort_order`
  );
  const categories = new Map();
  for (const row of rows) {
    const key = String(row.category_id);
    if (!categories.has(key)) {
      categories.set(key, {
        id: key,
        code: row.category_code,
        name: row.category_name,
        items: [],
      });
    }
    if (row.item_id !== null) {
      categories.get(key).items.push({
        id: String(row.item_id),
        code: row.item_code,
        label: row.item_label,
        criticalSafety: Boolean(row.is_critical_safety),
        active: Boolean(row.item_active),
      });
    }
  }
  res.json({ categories: [...categories.values()] });
}));

router.patch("/items/:itemId", requireRoles("admin"), asyncRoute(async (req, res) => {
  const itemId = String(req.params.itemId);
  const { label, categoryId, criticalSafety, active } = req.body ?? {};
  if (!/^\d+$/.test(itemId)) throw new HttpError(400, "รหัส Checklist ไม่ถูกต้อง", "INVALID_CHECKLIST_ID");
  if (typeof label !== "string" || !label.trim() || label.trim().length > 500) {
    throw new HttpError(400, "ข้อความ Checklist ไม่ถูกต้อง", "INVALID_CHECKLIST_LABEL");
  }
  if (!/^\d+$/.test(String(categoryId)) || typeof criticalSafety !== "boolean" || typeof active !== "boolean") {
    throw new HttpError(400, "ข้อมูล Checklist ไม่ถูกต้อง", "INVALID_CHECKLIST_ITEM");
  }
  const [result] = await pool.execute(
    `UPDATE checklist_items
        SET label = ?, category_id = ?, is_critical_safety = ?, is_active = ?
      WHERE id = ?`,
    [label.trim(), categoryId, criticalSafety, active, itemId]
  );
  if (!result.affectedRows) throw new HttpError(404, "ไม่พบ Checklist", "CHECKLIST_ITEM_NOT_FOUND");
  res.json({ ok: true });
}));

export default router;
