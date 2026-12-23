import { createHash, randomBytes, randomUUID } from "node:crypto";
import { config } from "./config.js";
import { pool } from "./db.js";
import { asyncRoute, HttpError } from "./errors.js";

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function createOpaqueToken() {
  return randomBytes(32).toString("base64url");
}

export function newStoredFilename() {
  return randomUUID();
}

export function setSessionCookie(res, token, maxAge) {
  res.cookie(config.sessionCookieKey, token, {
    httpOnly: true,
    secure: config.secureCookies,
    sameSite: "strict",
    path: "/",
    maxAge,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(config.sessionCookieKey, {
    httpOnly: true,
    secure: config.secureCookies,
    sameSite: "strict",
    path: "/",
  });
}

export const requireAuth = asyncRoute(async (req, res, next) => {
  const token = req.cookies?.[config.sessionCookieKey];
  if (!token) throw new HttpError(401, "กรุณาเข้าสู่ระบบ", "AUTH_REQUIRED");
  const tokenHash = hashToken(token);
  const [rows] = await pool.execute(
    `SELECT u.id, u.username, u.email, u.full_name, u.role, u.status,
            u.must_change_password, s.id AS session_id
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND u.status = 'active'
      LIMIT 1`,
    [tokenHash]
  );
  if (!rows.length) {
    clearSessionCookie(res);
    throw new HttpError(401, "Session หมดอายุหรือไม่มีสิทธิ์ใช้งาน กรุณาเข้าสู่ระบบใหม่", "SESSION_INVALID");
  }
  const user = rows[0];
  const [assignments] = user.role === "inspector"
    ? await pool.execute(
      "SELECT area_id FROM user_area_assignments WHERE user_id = ? ORDER BY area_id",
      [user.id]
    )
    : [[]];
  req.auth = {
    id: String(user.id),
    username: user.username,
    email: user.email,
    fullName: user.full_name,
    role: user.role,
    mustChangePassword: Boolean(user.must_change_password),
    assignedAreaIds: assignments.map((row) => String(row.area_id)),
    sessionId: String(user.session_id),
    sessionTokenHash: tokenHash,
  };
  next();
});

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.auth) return next(new HttpError(401, "กรุณาเข้าสู่ระบบ", "AUTH_REQUIRED"));
    if (!roles.includes(req.auth.role)) {
      return next(new HttpError(403, "บัญชีนี้ไม่มีสิทธิ์เข้าถึงรายการนี้", "FORBIDDEN"));
    }
    return next();
  };
}

export function requireChangedPassword(req, res, next) {
  if (req.auth?.mustChangePassword) {
    return next(new HttpError(403, "กรุณาเปลี่ยนรหัสผ่านก่อนใช้งานระบบ", "PASSWORD_CHANGE_REQUIRED"));
  }
  return next();
}

export function requireCsrfHeader(req, res, next) {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("X-CareCheck-Request") !== "1") {
    return next(new HttpError(403, "คำขอไม่ผ่านการตรวจสอบความปลอดภัย", "CSRF_CHECK_FAILED"));
  }
  return next();
}

export function requireAreaAccess(req, res, next) {
  if (req.auth.role !== "inspector") return next();
  if (req.auth.assignedAreaIds.includes(String(req.params.areaId ?? req.body?.areaId))) return next();
  return next(new HttpError(403, "ไม่มีสิทธิ์เข้าถึงพื้นที่นี้", "AREA_FORBIDDEN"));
}
