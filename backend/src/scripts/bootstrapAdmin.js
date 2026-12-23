import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { passwordIsValid } from "../passwordPolicy.js";

const username = process.env.INITIAL_ADMIN_USERNAME?.trim();
const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
const fullName = process.env.INITIAL_ADMIN_FULL_NAME?.trim();
const password = process.env.INITIAL_ADMIN_PASSWORD;

try {
  if (!username || !/^[A-Za-z0-9._-]{3,80}$/.test(username)) throw new Error("INITIAL_ADMIN_USERNAME is missing or invalid");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("INITIAL_ADMIN_EMAIL is missing or invalid");
  if (!fullName || fullName.length > 150) throw new Error("INITIAL_ADMIN_FULL_NAME is missing or invalid");
  if (!passwordIsValid(password)) throw new Error("INITIAL_ADMIN_PASSWORD must be at least 12 characters with lowercase, uppercase, and a number");

  const connection = await pool.getConnection();
  let lockAcquired = false;
  try {
    const [[lock]] = await connection.execute("SELECT GET_LOCK('carecheck_initial_admin_bootstrap', 10) AS acquired");
    if (Number(lock.acquired) !== 1) throw new Error("Could not acquire the initial Admin bootstrap lock");
    lockAcquired = true;
    const [admins] = await connection.execute("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (admins.length) throw new Error("An Admin already exists; bootstrap refuses to create another one");

    const passwordHash = await bcrypt.hash(password, 12);
    await connection.execute(
      `INSERT INTO users (username, email, password_hash, full_name, role, status, must_change_password)
       VALUES (?, ?, ?, ?, 'admin', 'active', TRUE)`,
      [username, email, passwordHash, fullName]
    );
  } finally {
    try {
      if (lockAcquired) await connection.execute("SELECT RELEASE_LOCK('carecheck_initial_admin_bootstrap')");
    } finally {
      connection.release();
    }
  }
  console.log("Initial Admin created. Change the password at first login.");
} catch (error) {
  console.error("Could not bootstrap the initial Admin:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
