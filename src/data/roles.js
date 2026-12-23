export const ROLES = {
  reporter: {
    key: "reporter",
    label: "ผู้แจ้งซ่อม",
  },
  technician: {
    key: "technician",
    label: "ช่าง",
  },
  admin: {
    key: "admin",
    label: "ผู้ดูแลระบบ",
  },
};

export function can(user, permission) {
  const role = user?.role;
  const map = {
    createJob: ["reporter", "admin"],
    viewAllJobs: ["admin", "technician"],
    viewOwnJobs: ["reporter", "admin", "technician"],
    techActions: ["technician", "admin"],
    confirmJob: ["reporter", "admin"],
    assignJob: ["admin"],
    manageUsers: ["admin"],
    manageMaster: ["admin"],
    reports: ["admin"],
    settings: ["admin"],
    analysis: ["technician", "admin"],
    myJobs: ["technician", "admin"],
  };
  return Boolean(role && map[permission]?.includes(role));
}

export const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "LayoutDashboard", roles: ["reporter", "technician", "admin"] },
  { to: "/report", label: "แจ้งซ่อม", icon: "ClipboardPlus", roles: ["reporter", "admin"] },
  { to: "/jobs", label: "รายการแจ้งซ่อม", icon: "ListChecks", roles: ["reporter", "technician", "admin"] },
  { to: "/my-jobs", label: "งานของฉัน", icon: "Wrench", roles: ["technician", "admin"] },
  { to: "/my-requests", label: "งานของฉัน", icon: "FolderOpen", roles: ["reporter"] },
  { to: "/analysis", label: "วิเคราะห์สาเหตุ", icon: "Stethoscope", roles: ["technician", "admin"] },
  { to: "/reports", label: "รายงาน", icon: "BarChart3", roles: ["admin"] },
  { to: "/master", label: "จัดการข้อมูล", icon: "Database", roles: ["admin"] },
  { to: "/users", label: "ผู้ใช้งาน", icon: "Users", roles: ["admin"] },
  { to: "/settings", label: "ตั้งค่า", icon: "Settings", roles: ["admin"] },
];
