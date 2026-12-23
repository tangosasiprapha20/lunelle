
import fs from "node:fs/promises";
import path from "node:path";
import { pool } from "./db.js";

export async function ensureSchema() {
  const schemaPath = path.resolve(process.cwd(), "database/schema.sql");
  const schema = await fs.readFile(schemaPath, "utf8");

  const statements = schema
    .split(/;\s*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await pool.query(statement);
  }

  // เพิ่มคอลัมน์รูปโปรไฟล์ให้ตาราง users ที่มีอยู่แล้ว
  const [columns] = await pool.query(
    "SHOW COLUMNS FROM users LIKE 'profile_image'"
  );

  if (columns.length === 0) {
    await pool.query(
      "ALTER TABLE users ADD COLUMN profile_image VARCHAR(500) NULL"
    );
  }
}
