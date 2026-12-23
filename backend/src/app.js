import profileRouter from "./routes/profile.js";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { config } from "./config.js";
import { pool } from "./db.js";
import { errorHandler, HttpError } from "./errors.js";
import areasRouter from "./routes/areas.js";
import authRouter from "./routes/auth.js";
import checklistRouter from "./routes/checklist.js";
import inspectionsRouter from "./routes/inspections.js";
import reportsRouter from "./routes/reports.js";
import usersRouter from "./routes/users.js";
import { requireCsrfHeader } from "./security.js";

export const app = express();
const allowedOrigins = new Set(config.frontendOrigins);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new HttpError(403, "Origin นี้ไม่ได้รับอนุญาต", "ORIGIN_NOT_ALLOWED"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "X-CareCheck-Request"],
  maxAge: 600,
}));
app.use(cookieParser());
app.use(express.json({ limit: "256kb" }));
app.use("/api/v1", requireCsrfHeader);

app.get("/api/v1/health", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", service: "carecheck-api" });
  } catch (error) {
    next(error);
  }
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/profile", profileRouter); 
app.use("/api/v1/users", usersRouter);
app.use("/api/v1/areas", areasRouter);
app.use("/api/v1/checklist", checklistRouter);
app.use("/api/v1/inspections", inspectionsRouter);
app.use("/api/v1/reports", reportsRouter);
app.use("/api/v1", (req, _res, next) => next(new HttpError(404, "ไม่พบ API ที่ร้องขอ", "API_NOT_FOUND")));
app.use(errorHandler);
