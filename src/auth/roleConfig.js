export const PORTALS = {
  admin: {
    role: "admin",
    label: "Admin",
    description: "จัดการผู้ใช้งาน พื้นที่ Checklist และการตั้งค่าระบบ",
    loginPath: "/login/admin",
    dashboardPath: "/admin/dashboard",
  },
  inspector: {
    role: "inspector",
    label: "Inspector",
    description: "ตรวจสอบพื้นที่ที่ได้รับมอบหมาย บันทึก Checklist และหลักฐาน",
    loginPath: "/login/inspector",
    dashboardPath: "/inspector/dashboard",
  },
  executive: {
    role: "executive",
    label: "Executive",
    description: "ติดตามคะแนนความพร้อมและรายงานภาพรวมสำหรับผู้บริหาร",
    loginPath: "/login/executive",
    dashboardPath: "/executive/dashboard",
  },
};

export const ROLE_LABELS = {
  admin: "ผู้ดูแลระบบ",
  inspector: "ผู้ตรวจสอบ",
  executive: "ผู้บริหาร",
};

export function landingPath(role) {
  return PORTALS[role]?.dashboardPath ?? "/";
}

export function loginPathForUrl(pathname) {
  if (pathname.startsWith("/admin/")) return PORTALS.admin.loginPath;
  if (pathname.startsWith("/inspector/")) return PORTALS.inspector.loginPath;
  if (pathname.startsWith("/executive/")) return PORTALS.executive.loginPath;
  return "/";
}
