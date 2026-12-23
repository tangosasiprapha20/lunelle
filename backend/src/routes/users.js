import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { asyncRoute, HttpError } from "../errors.js";
import { ROLES } from "../roles.js";
import { createOpaqueToken, hashToken, requireAuth, requireChangedPassword, requireRoles } from "../security.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[A-Za-z0-9._-]{3,80}$/;

function requireText(value, field, maxLength) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
    throw new HttpError(400, `ข้อมูล ${field} ไม่ถูกต้อง`, "INVALID_USER_INPUT");
  }
  return value.trim();
}

function validateUserInput(body, includeUsername = false) {
  const user = {
    fullName: requireText(body.fullName, "ชื่อ-นามสกุล", 150),
    email: requireText(body.email, "อีเมล", 254).toLowerCase(),
    role: body.role,
    status: body.status ?? "active",
    areaIds: body.areaIds ?? [],
  };
  if (!emailPattern.test(user.email)) throw new HttpError(400, "รูปแบบอีเมลไม่ถูกต้อง", "INVALID_EMAIL");
  if (!ROLES.includes(user.role)) throw new HttpError(400, "Role ไม่ถูกต้อง", "INVALID_ROLE");
  if (!["active", "inactive"].includes(user.status)) throw new HttpError(400, "สถานะบัญชีไม่ถูกต้อง", "INVALID_STATUS");
  if (!Array.isArray(user.areaIds) || user.areaIds.some((id) => !/^\d+$/.test(String(id)))) {
    throw new HttpError(400, "รายการพื้นที่ที่มอบหมายไม่ถูกต้อง", "INVALID_AREA_ASSIGNMENTS");
  }
  if (user.role !== "inspector" && user.areaIds.length) {
    throw new HttpError(400, "กำหนดพื้นที่ให้ได้เฉพาะ Inspector", "INVALID_AREA_ASSIGNMENTS");
  }
  if (includeUsername) {
    user.username = requireText(body.username, "ชื่อผู้ใช้", 80);
    if (!usernamePattern.test(user.username)) {
      throw new HttpError(400, "ชื่อผู้ใช้ต้องเป็นตัวอักษร ตัวเลข จุด ขีดกลาง หรือขีดล่าง อย่างน้อย 3 ตัว", "INVALID_USERNAME");
    }
  }
  return user;
}

async function replaceAssignments(connection, userId, areaIds, assignedBy) {
  const ids = [...new Set(areaIds.map(String))];
  if (ids.length) {
    const placeholders = ids.map(() => "?").join(",");
    const [rows] = await connection.execute(
      `SELECT id FROM areas WHERE id IN (${placeholders}) AND is_active = TRUE AND deleted_at IS NULL`,
      ids
    );
    if (rows.length !== ids.length) throw new HttpError(400, "มีพื้นที่ที่ไม่มีอยู่หรือปิดใช้งานในรายการมอบหมาย", "AREA_ASSIGNMENT_NOT_FOUND");
  }
  await connection.execute("DELETE FROM user_area_assignments WHERE user_id = ?", [userId]);
  for (const areaId of ids) {
    await connection.execute(
      "INSERT INTO user_area_assignments (user_id, area_id, assigned_by) VALUES (?, ?, ?)",
      [userId, areaId, assignedBy]
    );
  }
}

async function createResetLink(connection, userId) {
  const token = createOpaqueToken();
  const tokenHash = hashToken(token);
  await connection.execute("DELETE FROM password_reset_tokens WHERE user_id = ?", [userId]);
  await connection.execute(
    "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE))",
    [userId, tokenHash]
  );
  const origin = process.env.FRONTEND_ORIGINS?.split(",")[0]?.trim() ?? "http://localhost:5173";
  return `${origin}/reset-password?token=${encodeURIComponent(token)}`;
}

async function ensureNotLastAdmin(connection, targetId, role, status) {
  if (role !== "admin" || status !== "active") {
    const [rows] = await connection.execute(
      "SELECT id FROM users WHERE role = 'admin' AND status = 'active' AND id <> ? FOR UPDATE",
      [targetId]
    );
    if (rows.length < 1) throw new HttpError(409, "ต้องมีบัญชี Admin ที่ใช้งานได้อย่างน้อยหนึ่งบัญชี", "LAST_ADMIN_REQUIRED");
  }
}

async function lockActiveAdmins(connection) {
  await connection.execute(
    "SELECT id FROM users WHERE role = 'admin' AND status = 'active' ORDER BY id FOR UPDATE"
  );
}

router.use(requireAuth, requireChangedPassword, requireRoles("admin"));

router.get("/", asyncRoute(async (req, res) => {
  const q = typeof req.query.q === "string" ? `%${req.query.q.trim()}%` : "%";
  const [users] = await pool.execute(
    `SELECT u.id, u.username, u.email, u.full_name, u.role, u.status, u.must_change_password, u.created_at
       FROM users u
      WHERE u.username LIKE ? OR u.email LIKE ? OR u.full_name LIKE ?
      ORDER BY u.created_at DESC
      LIMIT 200`,
    [q, q, q]
  );
  const ids = users.map((user) => String(user.id));
  let assigned = [];
  if (ids.length) {
    const placeholders = ids.map(() => "?").join(",");
    [assigned] = await pool.execute(
      `SELECT user_id, area_id FROM user_area_assignments WHERE user_id IN (${placeholders})`,
      ids
    );
  }
  res.json({
    users: users.map((user) => ({
      id: String(user.id),
      username: user.username,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      status: user.status,
      mustChangePassword: Boolean(user.must_change_password),
      createdAt: user.created_at,
      assignedAreaIds: assigned.filter((item) => String(item.user_id) === String(user.id)).map((item) => String(item.area_id)),
    })),
  });
}));

router.post("/", asyncRoute(async (req, res) => {
  const user = validateUserInput(req.body ?? {}, true);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const randomPasswordHash = await bcrypt.hash(createOpaqueToken(), 12);
    const [result] = await connection.execute(
      `INSERT INTO users (username, email, password_hash, full_name, role, status, must_change_password)
       VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
      [user.username, user.email, randomPasswordHash, user.fullName, user.role, user.status]
    );
    await replaceAssignments(connection, result.insertId, user.areaIds, req.auth.id);
    const resetUrl = await createResetLink(connection, result.insertId);
    await connection.commit();
    res.status(201).json({
      user: {
        id: String(result.insertId),
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
        mustChangePassword: true,
        assignedAreaIds: user.areaIds.map(String),
      },
      resetUrl,
      expiresInMinutes: 30,
    });
  } catch (error) {
    await connection.rollback();
    if (error.code === "ER_DUP_ENTRY") throw new HttpError(409, "ชื่อผู้ใช้หรืออีเมลนี้ถูกใช้งานแล้ว", "USER_ALREADY_EXISTS");
    throw error;
  } finally {
    connection.release();
  }
}));

router.put("/:id", asyncRoute(async (req, res) => {
  const id = String(req.params.id);
  if (!/^\d+$/.test(id)) throw new HttpError(400, "รหัสผู้ใช้ไม่ถูกต้อง", "INVALID_USER_ID");
  const user = validateUserInput(req.body ?? {});
  if (id === req.auth.id && (user.role !== "admin" || user.status !== "active")) {
    throw new HttpError(409, "ไม่สามารถลดสิทธิ์หรือปิดใช้งานบัญชีของตนเองได้", "SELF_LOCKOUT_PREVENTED");
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await lockActiveAdmins(connection);
    const [currentRows] = await connection.execute("SELECT id, role, status FROM users WHERE id = ? FOR UPDATE", [id]);
    if (!currentRows.length) throw new HttpError(404, "ไม่พบบัญชีผู้ใช้", "USER_NOT_FOUND");
    await ensureNotLastAdmin(connection, id, user.role, user.status);
    const [result] = await connection.execute(
      "UPDATE users SET email = ?, full_name = ?, role = ?, status = ? WHERE id = ?",
      [user.email, user.fullName, user.role, user.status, id]
    );
    if (!result.affectedRows) throw new HttpError(404, "ไม่พบบัญชีผู้ใช้", "USER_NOT_FOUND");
    await replaceAssignments(connection, id, user.areaIds, req.auth.id);
    if (user.status === "inactive" || currentRows[0].role !== user.role) {
      await connection.execute("DELETE FROM user_sessions WHERE user_id = ?", [id]);
    }
    await connection.commit();
    res.json({ user: { id, username: currentRows[0].username, ...user, assignedAreaIds: user.areaIds.map(String) } });
  } catch (error) {
    await connection.rollback();
    if (error.code === "ER_DUP_ENTRY") throw new HttpError(409, "อีเมลนี้ถูกใช้งานแล้ว", "EMAIL_ALREADY_EXISTS");
    throw error;
  } finally {
    connection.release();
  }
}));

router.post("/:id/reset-password", asyncRoute(async (req, res) => {
  const id = String(req.params.id);
  if (!/^\d+$/.test(id)) throw new HttpError(400, "รหัสผู้ใช้ไม่ถูกต้อง", "INVALID_USER_ID");
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute("SELECT id FROM users WHERE id = ? AND status = 'active' FOR UPDATE", [id]);
    if (!rows.length) throw new HttpError(404, "ไม่พบบัญชีที่เปิดใช้งาน", "USER_NOT_FOUND");
    const resetUrl = await createResetLink(connection, id);
    await connection.execute("UPDATE users SET must_change_password = TRUE WHERE id = ?", [id]);
    await connection.execute("DELETE FROM user_sessions WHERE user_id = ?", [id]);
    await connection.commit();
    res.json({ resetUrl, expiresInMinutes: 30 });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

router.patch("/:id/status", asyncRoute(async (req, res) => {
  const id = String(req.params.id);
  const { status } = req.body ?? {};
  if (!/^\d+$/.test(id) || !["active", "inactive"].includes(status)) {
    throw new HttpError(400, "ข้อมูลสถานะไม่ถูกต้อง", "INVALID_STATUS");
  }
  if (id === req.auth.id && status === "inactive") {
    throw new HttpError(409, "ไม่สามารถปิดใช้งานบัญชีของตนเองได้", "SELF_LOCKOUT_PREVENTED");
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await lockActiveAdmins(connection);
    const [rows] = await connection.execute("SELECT role FROM users WHERE id = ? FOR UPDATE", [id]);
    if (!rows.length) throw new HttpError(404, "ไม่พบบัญชีผู้ใช้", "USER_NOT_FOUND");
    await ensureNotLastAdmin(connection, id, rows[0].role, status);
    await connection.execute("UPDATE users SET status = ? WHERE id = ?", [status, id]);
    if (status === "inactive") await connection.execute("DELETE FROM user_sessions WHERE user_id = ?", [id]);
    await connection.commit();
    res.json({ id, status });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

export default router;
