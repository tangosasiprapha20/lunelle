export class HttpError extends Error {
  constructor(status, message, code = "REQUEST_FAILED") {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

export function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status)
    ? error.status
    : error.code === "LIMIT_FILE_SIZE" ? 413
      : error.code === "LIMIT_FILE_COUNT" ? 400
        : error.type === "entity.parse.failed" ? 400
          : 500;
  const message = error.code === "LIMIT_FILE_SIZE"
    ? "รูปภาพมีขนาดใหญ่เกินกำหนด"
    : error.code === "LIMIT_FILE_COUNT"
      ? "แนบรูปภาพได้ไม่เกิน 3 รูป"
      : error.type === "entity.parse.failed"
        ? "ข้อมูล JSON ไม่ถูกต้อง"
        : error.message;
  if (status >= 500) console.error("API request failed", { method: req.method, path: req.path, error });
  res.status(status).json({
    error: {
      code: status === 413 ? "UPLOAD_TOO_LARGE" : error.code ?? "INTERNAL_SERVER_ERROR",
      message: status >= 500 && process.env.NODE_ENV === "production"
        ? "เกิดข้อผิดพลาดในระบบ กรุณาลองอีกครั้ง"
        : message,
    },
  });
}
