import { Router } from "express";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import { config } from "../config.js";
import { pool } from "../db.js";
import { asyncRoute, HttpError } from "../errors.js";
import { passwordIsValid } from "../passwordPolicy.js";
import { roleMatchesPortal } from "../roles.js";
import { clearSessionCookie, createOpaqueToken, hashToken, requireAuth, setSessionCookie } from "../security.js";

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "LOGIN_RATE_LIMIT", message: "พยายามเข้าสู่ระบบหลายครั้งเกินไป กรุณารอแล้วลองใหม่" } },
});
const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});
const dummyHash = await bcrypt.hash(randomBytes(32).toString("hex"), 12);

function publicUser(user, assignedAreaIds = []) {
  return {
    id: String(user.id),
    username: user.username,
    email: user.email,
    fullName: user.full_name,
    role: user.role,
    status: user.status,
    mustChangePassword: Boolean(user.must_change_password),
    assignedAreaIds,
  };
}

router.post("/login/:portal", loginLimiter, asyncRoute(async (req, res) => {
  const { portal } = req.params;
  const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!["admin", "inspector", "executive"].includes(portal)) {
    throw new HttpError(404, "ไม่พบ Portal ที่เลือก", "PORTAL_NOT_FOUND");
  }
  if (!username || !password) throw new HttpError(400, "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน", "LOGIN_FIELDS_REQUIRED");

  const [rows] = await pool.execute(
    `SELECT id, username, email, password_hash, full_name, role, status, must_change_password
       FROM users
      WHERE username = ? OR email = ?
      LIMIT 1`,
    [username, username.toLowerCase()]
  );
  const user = rows[0];
  const validPassword = await bcrypt.compare(password, user?.password_hash ?? dummyHash);
  if (!user || !validPassword || user.status !== "active") {
    throw new HttpError(401, "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", "INVALID_CREDENTIALS");
  }
  if (!roleMatchesPortal(user.role, portal)) {
    throw new HttpError(403, "ประเภทบัญชีไม่ตรงกับ Portal ที่เลือก", "PORTAL_ROLE_MISMATCH");
  }

  const token = createOpaqueToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + config.sessionHours * 60 * 60 * 1000);
  await pool.execute(
    "INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
    [user.id, tokenHash, expiresAt]
  );
  setSessionCookie(res, token, expiresAt.getTime() - Date.now());
  const [assignments] = user.role === "inspector"
    ? await pool.execute("SELECT area_id FROM user_area_assignments WHERE user_id = ?", [user.id])
    : [[]];
  res.json({ user: publicUser(user, assignments.map((item) => String(item.area_id))) });
}));

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: {
    id: req.auth.id,
    username: req.auth.username,
    email: req.auth.email,
    fullName: req.auth.fullName,
    role: req.auth.role,
    mustChangePassword: req.auth.mustChangePassword,
    assignedAreaIds: req.auth.assignedAreaIds,
  } });
});

router.post("/logout", requireAuth, asyncRoute(async (req, res) => {
  await pool.execute("DELETE FROM user_sessions WHERE token_hash = ?", [req.auth.sessionTokenHash]);
  clearSessionCookie(res);
  res.status(204).end();
}));

router.post("/change-password", requireAuth, asyncRoute(async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (!passwordIsValid(newPassword)) {
    throw new HttpError(400, "รหัสผ่านใหม่ต้องมีอย่างน้อย 12 ตัวอักษร มีตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ และตัวเลข", "PASSWORD_POLICY");
  }
  const [rows] = await pool.execute("SELECT password_hash FROM users WHERE id = ? AND status = 'active'", [req.auth.id]);
  const matches = rows.length && await bcrypt.compare(String(currentPassword ?? ""), rows[0].password_hash);
  if (!matches) throw new HttpError(401, "รหัสผ่านปัจจุบันไม่ถูกต้อง", "CURRENT_PASSWORD_INVALID");
  const passwordHash = await bcrypt.hash(newPassword, 12);
  await pool.execute(
    "UPDATE users SET password_hash = ?, must_change_password = FALSE WHERE id = ?",
    [passwordHash, req.auth.id]
  );
  await pool.execute(
    "DELETE FROM user_sessions WHERE user_id = ? AND token_hash <> ?",
    [req.auth.id, req.auth.sessionTokenHash]
  );
  res.json({ ok: true });
}));

router.post("/password-reset/complete", resetLimiter, asyncRoute(async (req, res) => {
  const { token, newPassword } = req.body ?? {};
  if (typeof token !== "string" || token.length < 32) {
    throw new HttpError(400, "ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุ", "RESET_TOKEN_INVALID");
  }
  if (!passwordIsValid(newPassword)) {
    throw new HttpError(400, "รหัสผ่านใหม่ต้องมีอย่างน้อย 12 ตัวอักษร มีตัวพิมพ์เล็ก ตัวพิมพ์ใหญ่ และตัวเลข", "PASSWORD_POLICY");
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [tokens] = await connection.execute(
      `SELECT t.id AS token_id, t.user_id, u.status
         FROM password_reset_tokens t
         JOIN users u ON u.id = t.user_id
        WHERE t.token_hash = ? AND t.used_at IS NULL AND t.expires_at > UTC_TIMESTAMP()
        FOR UPDATE`,
      [hashToken(token)]
    );
    if (!tokens.length || tokens[0].status !== "active") {
      throw new HttpError(400, "ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุ", "RESET_TOKEN_INVALID");
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await connection.execute(
      "UPDATE users SET password_hash = ?, must_change_password = FALSE WHERE id = ?",
      [passwordHash, tokens[0].user_id]
    );
    await connection.execute("UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE id = ?", [tokens[0].token_id]);
    await connection.execute("DELETE FROM user_sessions WHERE user_id = ?", [tokens[0].user_id]);
    await connection.commit();
    clearSessionCookie(res);
    res.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

export default router;
