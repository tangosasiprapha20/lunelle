import { pool } from "../db.js";

const categories = [
  {
    code: "cleanliness",
    name: "ความสะอาด",
    items: [
      ["floor", "พื้นสะอาด แห้ง และไม่มีคราบสกปรก", false],
      ["surfaces", "พื้นผิวและจุดสัมผัสได้รับการทำความสะอาด", false],
      ["waste", "ถังขยะไม่ล้นและมีการคัดแยกตามประเภท", false],
    ],
  },
  {
    code: "orderliness",
    name: "ความเรียบร้อย",
    items: [
      ["clear-walkway", "ทางเดินและทางเข้าออกไม่มีสิ่งกีดขวาง", false],
      ["organized", "อุปกรณ์และสิ่งของจัดเก็บเป็นระเบียบ", false],
      ["signage", "ป้ายและข้อมูลประจำพื้นที่อยู่ในสภาพพร้อมใช้งาน", false],
    ],
  },
  {
    code: "equipment",
    name: "ความพร้อมของอุปกรณ์",
    items: [
      ["equipment-ready", "อุปกรณ์ประจำพื้นที่พร้อมใช้งาน", false],
      ["consumables", "วัสดุสิ้นเปลืองมีเพียงพอ", false],
      ["maintenance", "ไม่พบอุปกรณ์ชำรุดหรือความเสียหาย", false],
    ],
  },
  {
    code: "safety",
    name: "ความปลอดภัยของพื้นที่",
    items: [
      ["fire-safety", "ทางหนีไฟและอุปกรณ์ดับเพลิงเข้าถึงได้", true],
      ["electrical-safety", "ปลั๊ก สายไฟ และอุปกรณ์ไฟฟ้าอยู่ในสภาพปลอดภัย", true],
      ["hazards", "ไม่พบจุดเสี่ยงที่อาจทำให้เกิดอุบัติเหตุ", true],
    ],
  },
];

try {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const [categoryIndex, category] of categories.entries()) {
      await connection.execute(
        `INSERT INTO checklist_categories (code, name, sort_order, is_active)
         VALUES (?, ?, ?, TRUE)
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
        [category.code, category.name, categoryIndex + 1]
      );
      const [[categoryRow]] = await connection.execute(
        "SELECT id FROM checklist_categories WHERE code = ?",
        [category.code]
      );
      for (const [itemIndex, [code, label, critical]] of category.items.entries()) {
        await connection.execute(
          `INSERT INTO checklist_items
             (category_id, code, label, is_critical_safety, sort_order, is_active)
           VALUES (?, ?, ?, ?, ?, TRUE)
           ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
          [categoryRow.id, code, label, critical, itemIndex + 1]
        );
      }
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  console.log("CareCheck checklist categories and items are ready.");
} catch (error) {
  console.error("Could not seed the checklist:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
