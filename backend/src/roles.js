export const ROLES = Object.freeze(["admin", "inspector", "executive"]);

export const PORTAL_ROLES = Object.freeze({
  admin: "admin",
  inspector: "inspector",
  executive: "executive",
});

export function roleMatchesPortal(role, portal) {
  return PORTAL_ROLES[portal] === role;
}

export function hasRole(user, allowedRoles) {
  return Boolean(user && allowedRoles.includes(user.role));
}
