export const AREA_TYPES = [
  "ห้องตรวจ",
  "ห้องพักเจ้าหน้าที่",
  "ห้องประชุม",
  "ห้องน้ำ",
  "พื้นที่ส่วนกลาง",
];

export const CHECKLIST_GROUPS = [
  {
    id: "cleanliness",
    label: "ความสะอาด",
    items: [
      { id: "floor", label: "พื้นสะอาด แห้ง และไม่มีคราบสกปรก" },
      { id: "surfaces", label: "พื้นผิวและจุดสัมผัสได้รับการทำความสะอาด" },
      { id: "waste", label: "ถังขยะไม่ล้นและมีการคัดแยกตามประเภท" },
    ],
  },
  {
    id: "orderliness",
    label: "ความเรียบร้อย",
    items: [
      { id: "clear-walkway", label: "ทางเดินและทางเข้าออกไม่มีสิ่งกีดขวาง" },
      { id: "organized", label: "อุปกรณ์และสิ่งของจัดเก็บเป็นระเบียบ" },
      { id: "signage", label: "ป้ายและข้อมูลประจำพื้นที่อยู่ในสภาพพร้อมใช้งาน" },
    ],
  },
  {
    id: "equipment",
    label: "ความพร้อมของอุปกรณ์",
    items: [
      { id: "equipment-ready", label: "อุปกรณ์ประจำพื้นที่พร้อมใช้งาน" },
      { id: "consumables", label: "วัสดุสิ้นเปลืองมีเพียงพอ" },
      { id: "maintenance", label: "ไม่พบอุปกรณ์ชำรุดหรือความเสียหาย" },
    ],
  },
  {
    id: "safety",
    label: "ความปลอดภัยของพื้นที่",
    items: [
      { id: "fire-safety", label: "ทางหนีไฟและอุปกรณ์ดับเพลิงเข้าถึงได้", critical: true },
      { id: "electrical-safety", label: "ปลั๊ก สายไฟ และอุปกรณ์ไฟฟ้าอยู่ในสภาพปลอดภัย", critical: true },
      { id: "hazards", label: "ไม่พบจุดเสี่ยงที่อาจทำให้เกิดอุบัติเหตุ", critical: true },
    ],
  },
];

export const CHECKLIST_ITEMS = CHECKLIST_GROUPS.flatMap((group) =>
  group.items.map((item) => ({ ...item, groupId: group.id, groupLabel: group.label }))
);

export function calculateInspectionScore(answers) {
  const applicable = CHECKLIST_ITEMS.filter((item) => answers[item.id] !== "na");
  if (applicable.length === 0) return 0;
  const passed = applicable.filter((item) => answers[item.id] === "pass").length;
  return Math.round((passed / applicable.length) * 100);
}

export function getInspectionStatus(score) {
  if (score >= 90) return "พร้อมใช้งาน";
  if (score >= 70) return "ควรปรับปรุง";
  return "ต้องปรับปรุง";
}

export function getSafetyFailures(answers) {
  return CHECKLIST_ITEMS.filter((item) => item.critical && answers[item.id] === "fail");
}

export function getInspectionTrend(inspections, days = 7, endDate = new Date()) {
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  const start = new Date(end);
  start.setDate(start.getDate() - days + 1);
  start.setHours(0, 0, 0, 0);
  const bucketCount = days <= 7 ? days : 6;
  const bucketLength = (end.getTime() - start.getTime() + 1) / bucketCount;
  const trend = Array.from({ length: bucketCount }, (_, index) => {
    const bucketStart = new Date(start.getTime() + bucketLength * index);
    const bucketEnd = new Date(start.getTime() + bucketLength * (index + 1));
    const values = inspections.filter((inspection) => {
      const date = new Date(inspection.createdAt);
      return date >= bucketStart && date < bucketEnd;
    });
    const label = days <= 7
      ? bucketStart.toLocaleDateString("th-TH", { weekday: "short" })
      : bucketStart.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
    return {
      label,
      value: values.length
        ? Math.round(values.reduce((sum, item) => sum + item.score, 0) / values.length)
        : null,
    };
  });
  return trend.filter((item) => item.value !== null);
}

export function formatDateTime(value) {
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function daysAgo(days, hour, minute) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function createDemoAreas() {
  return [
    { id: "area-001", name: "ห้องตรวจ 204", type: "ห้องตรวจ", building: "อาคารผู้ป่วยนอก", floor: "2", details: "ห้องตรวจโรคทั่วไป ฝั่งตะวันออก" },
    { id: "area-002", name: "ห้องพักเจ้าหน้าที่ 3A", type: "ห้องพักเจ้าหน้าที่", building: "อาคารผู้ป่วยใน", floor: "3", details: "พื้นที่พักเวรประจำชั้น 3" },
    { id: "area-003", name: "ห้องประชุมศรีตรัง", type: "ห้องประชุม", building: "อาคารบริหาร", floor: "5", details: "ห้องประชุมใหญ่ รองรับ 20 คน" },
    { id: "area-004", name: "ห้องน้ำชั้น 2", type: "ห้องน้ำ", building: "อาคารผู้ป่วยนอก", floor: "2", details: "ห้องน้ำผู้รับบริการ โซนกลาง" },
    { id: "area-005", name: "โถงพักคอย B", type: "พื้นที่ส่วนกลาง", building: "อาคารผู้ป่วยใน", floor: "1", details: "โถงพักคอยด้านทิศเหนือ" },
    { id: "area-006", name: "ห้องตรวจ 108", type: "ห้องตรวจ", building: "อาคารผู้ป่วยนอก", floor: "1", details: "ห้องตรวจเวชปฏิบัติทั่วไป" },
    { id: "area-007", name: "ห้องพักเจ้าหน้าที่ฉุกเฉิน", type: "ห้องพักเจ้าหน้าที่", building: "อาคารฉุกเฉิน", floor: "1", details: "ห้องพักเวรหน่วยฉุกเฉิน" },
    { id: "area-008", name: "ห้องน้ำชั้น 1", type: "ห้องน้ำ", building: "อาคารศัลยกรรม", floor: "1", details: "ห้องน้ำใกล้โถงลิฟต์" },
  ];
}

export function createDemoInspections(areas) {
  const examples = [
    { areaId: "area-001", days: 0, hour: 9, minute: 18, inspector: "ธนกร วัฒนะ", fail: [] },
    { areaId: "area-004", days: 0, hour: 8, minute: 56, inspector: "วราภรณ์ ใจดี", fail: ["floor", "surfaces", "waste"] },
    { areaId: "area-002", days: 1, hour: 10, minute: 12, inspector: "พิมพ์ชนก สุขใจ", fail: ["equipment-ready"] },
    { areaId: "area-005", days: 3, hour: 14, minute: 30, inspector: "ธนกร วัฒนะ", fail: ["clear-walkway", "organized", "consumables", "electrical-safety"] },
  ];
  return examples.map((example, index) => {
    const area = areas.find((item) => item.id === example.areaId);
    const answers = Object.fromEntries(CHECKLIST_ITEMS.map((item) => [item.id, "pass"]));
    example.fail.forEach((id) => { answers[id] = "fail"; });
    if (index === 0) answers["signage"] = "na";
    const score = calculateInspectionScore(answers);
    const safetyFailures = getSafetyFailures(answers).map(({ id, label }) => ({ id, label }));
    return {
      id: `demo-inspection-${index + 1}`,
      areaId: example.areaId,
      areaName: area?.name ?? "พื้นที่ตัวอย่าง",
      areaType: area?.type ?? "",
      building: area?.building ?? "",
      floor: area?.floor ?? "",
      inspector: example.inspector,
      createdAt: daysAgo(example.days, example.hour, example.minute),
      answers,
      score,
      status: getInspectionStatus(score),
      safetyFailures,
      note: example.fail.length ? "ข้อมูลจำลอง: มีรายการที่ต้องติดตามแก้ไข" : "",
      photos: [],
      isDemo: true,
    };
  });
}
