
import { Router } from "express";
import multer from "multer";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { pool } from "../db.js";
import { asyncRoute, HttpError } from "../errors.js";
import {
  newStoredFilename,
  requireAuth,
  requireChangedPassword,
} from "../security.js";

const router = Router();

const imageMimes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const imageExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.maxImageBytes,
    files: 1,
  },
  fileFilter(_req, file, callback) {
    if (!imageMimes.has(file.mimetype)) {
      return callback(
        new HttpError(
          415,
          "รองรับเฉพาะไฟล์ JPG, PNG หรือ WEBP",
          "IMAGE_TYPE_NOT_ALLOWED"
        )
      );
    }
    callback(null, true);
  },
});

router.use(requireAuth, requireChangedPassword);

function isValidImageSignature(file) {
  const buffer = file.buffer;

  if (file.mimetype === "image/jpeg") {
    return buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
  }

  if (file.mimetype === "image/png") {
    return buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      );
  }

  if (file.mimetype === "image/webp") {
    return buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP";
  }

  return false;
}

router.get("/", asyncRoute(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT id, username, full_name, role, profile_image FROM users WHERE id = ? LIMIT 1",
    [req.auth.id]
  );

  if (!rows.length) {
    throw new HttpError(404, "ไม่พบผู้ใช้งาน", "USER_NOT_FOUND");
  }

  const user = rows[0];

  res.json({
    profile: {
      id: String(user.id),
      username: user.username,
      fullName: user.full_name,
      role: user.role,
      profileImage: user.profile_image
        ? `/api/v1/profile/image`
        : null,
    },
  });
}));

router.post(
  "/image",
  upload.single("image"),
  asyncRoute(async (req, res) => {
    const file = req.file;

    if (!file) {
      throw new HttpError(400, "กรุณาเลือกรูปภาพ", "IMAGE_REQUIRED");
    }

    if (!isValidImageSignature(file)) {
      throw new HttpError(
        415,
        "เนื้อหาไฟล์ไม่ตรงกับชนิดรูปภาพ",
        "IMAGE_SIGNATURE_INVALID"
      );
    }

    const [users] = await pool.execute(
      "SELECT profile_image FROM users WHERE id = ? LIMIT 1",
      [req.auth.id]
    );

    if (!users.length) {
      throw new HttpError(404, "ไม่พบผู้ใช้งาน", "USER_NOT_FOUND");
    }

    await mkdir(config.uploadDirectory, { recursive: true });

    const storedName =
      `${newStoredFilename()}${imageExtensions[file.mimetype]}`;

    const filePath = path.join(config.uploadDirectory, storedName);

    await writeFile(filePath, file.buffer, { flag: "wx" });

    try {
      await pool.execute(
        "UPDATE users SET profile_image = ? WHERE id = ?",
        [storedName, req.auth.id]
      );
    } catch (error) {
      await unlink(filePath).catch(() => {});
      throw error;
    }

    const oldImage = users[0].profile_image;

    if (oldImage) {
      await unlink(
        path.join(config.uploadDirectory, path.basename(oldImage))
      ).catch((error) => {
        console.error("Could not remove old profile image", error);
      });
    }

    res.status(200).json({
      profileImage: "/api/v1/profile/image",
    });
  })
);

router.get("/image", asyncRoute(async (req, res, next) => {
  const [rows] = await pool.execute(
    "SELECT profile_image FROM users WHERE id = ? LIMIT 1",
    [req.auth.id]
  );

  if (!rows.length || !rows[0].profile_image) {
    throw new HttpError(404, "ยังไม่มีรูปโปรไฟล์", "PROFILE_IMAGE_NOT_FOUND");
  }

  const storedName = path.basename(rows[0].profile_image);
  const filePath = path.join(config.uploadDirectory, storedName);

  res.setHeader("Content-Disposition", "inline");
  res.type(path.extname(storedName));
  res.sendFile(filePath, (error) => {
    if (error) next(error);
  });
}));

export default router;
