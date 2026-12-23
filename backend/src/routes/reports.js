
import { Router } from "express";
import { pool } from "../db.js";
import { asyncRoute, HttpError } from "../errors.js";
import {
  requireAuth,
  requireChangedPassword,
  requireRoles,
} from "../security.js";

const router = Router();

router.use(
  requireAuth,
  requireChangedPassword,
  requireRoles("admin", "executive")
);

function dateFilter(value, label) {
  const parsed =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00Z`)
      : null;

  if (
    !parsed ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    throw new HttpError(
      400,
      `กรุณาระบุ${label}ในรูปแบบ YYYY-MM-DD`,
      "INVALID_DATE_FILTER"
    );
  }

  return value;
}

function dateOnly(value) {
  return value instanceof Date
    ? value.toISOString().slice(0, 10)
    : String(value).slice(0, 10);
}

// GET /api/v1/reports/summary
router.get(
  "/summary",
  asyncRoute(async (req, res) => {
    const from = dateFilter(req.query.from, "วันที่เริ่มต้น");
    const to = dateFilter(req.query.to, "วันที่สิ้นสุด");

    if (from > to) {
      throw new HttpError(
        400,
        "วันที่เริ่มต้นต้องไม่อยู่หลังวันที่สิ้นสุด",
        "INVALID_DATE_RANGE"
      );
    }

    const startDate = `${from} 00:00:00`;
    const endDate = `${to} 00:00:00`;

    // 1. สรุปคะแนนเฉลี่ยและจำนวนครั้งที่ตรวจทั้งหมด
    const [summaryRows] = await pool.execute(
      `SELECT
          COUNT(*) AS inspection_count,
          ROUND(AVG(readiness_score), 1) AS average_score
       FROM inspections
       WHERE inspected_at >= ?
         AND inspected_at < DATE_ADD(?, INTERVAL 1 DAY)`,
      [startDate, endDate]
    );

    // 2. สถานะล่าสุดของแต่ละพื้นที่ในช่วงวันที่เลือก
    const [latestRows] = await pool.execute(
      `SELECT
          latest.status,
          COUNT(*) AS area_count
       FROM (
          SELECT
              area_id,
              status,
              ROW_NUMBER() OVER (
                  PARTITION BY area_id
                  ORDER BY inspected_at DESC, id DESC
              ) AS position
          FROM inspections
          WHERE inspected_at >= ?
            AND inspected_at < DATE_ADD(?, INTERVAL 1 DAY)
       ) AS latest
       INNER JOIN areas AS a
          ON a.id = latest.area_id
         AND a.is_active = TRUE
         AND a.deleted_at IS NULL
       WHERE latest.position = 1
       GROUP BY latest.status`,
      [startDate, endDate]
    );

    // 3. คะแนนเฉลี่ยและจำนวนครั้งที่ตรวจของแต่ละพื้นที่
    const [areaRows] = await pool.execute(
      `SELECT
          a.id AS area_id,
          a.name,
          a.building,
          a.floor,
          COUNT(i.id) AS inspection_count,
          ROUND(AVG(i.readiness_score), 1) AS average_score
       FROM areas AS a
       LEFT JOIN inspections AS i
          ON i.area_id = a.id
         AND i.inspected_at >= ?
         AND i.inspected_at < DATE_ADD(?, INTERVAL 1 DAY)
       WHERE a.is_active = TRUE
         AND a.deleted_at IS NULL
       GROUP BY
          a.id,
          a.name,
          a.building,
          a.floor
       ORDER BY
          CASE WHEN COUNT(i.id) = 0 THEN 1 ELSE 0 END ASC,
          AVG(i.readiness_score) DESC,
          a.name ASC`,
      [startDate, endDate]
    );

    // 4. แนวโน้มคะแนนเฉลี่ยรายวัน
    const [trendRows] = await pool.execute(
      `SELECT
          DATE(inspected_at) AS inspection_date,
          ROUND(AVG(readiness_score), 1) AS average_score
       FROM inspections
       WHERE inspected_at >= ?
         AND inspected_at < DATE_ADD(?, INTERVAL 1 DAY)
       GROUP BY DATE(inspected_at)
       ORDER BY inspection_date ASC`,
      [startDate, endDate]
    );

    // 5. เตรียมจำนวนพื้นที่ตามสถานะ
    const counts = {
      ready: 0,
      should_improve: 0,
      must_improve: 0,
    };

    latestRows.forEach((row) => {
      if (Object.prototype.hasOwnProperty.call(counts, row.status)) {
        counts[row.status] = Number(row.area_count);
      }
    });

    // 6. ส่งข้อมูลรายงานกลับ Frontend
    res.json({
      period: {
        from,
        to,
      },

      averageScore:
        summaryRows[0].average_score === null
          ? null
          : Number(summaryRows[0].average_score),

      inspectionCount: Number(summaryRows[0].inspection_count),

      latestAreaStatusCounts: counts,

      areas: areaRows.map((area) => ({
        id: String(area.area_id),
        name: area.name,
        building: area.building,
        floor: area.floor,
        inspectionCount: Number(area.inspection_count),
        averageScore:
          area.average_score === null
            ? null
            : Number(area.average_score),
      })),

      trend: trendRows.map((row) => ({
        date: dateOnly(row.inspection_date),
        averageScore: Number(row.average_score),
      })),
    });
  })
);

export default router;
