
const API_ROOT = `${import.meta.env.VITE_CARECHECK_API_URL ?? ""}/api/v1`;

export class CareCheckApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = "CareCheckApiError";
    this.status = status;
    this.code = code;
  }
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers ?? {});
  headers.set("X-CareCheck-Request", "1");

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_ROOT}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") ?? "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new CareCheckApiError(
      body?.error?.message ?? "ติดต่อระบบไม่สำเร็จ กรุณาลองอีกครั้ง",
      response.status,
      body?.error?.code ?? "REQUEST_FAILED"
    );
  }

  return body;
}

function jsonBody(value) {
  return JSON.stringify(value);
}

export const careCheckApi = {
  auth: {
    me: () => request("/auth/me"),

    login: (portal, credentials) =>
      request(`/auth/login/${encodeURIComponent(portal)}`, {
        method: "POST",
        body: jsonBody(credentials),
      }),

    logout: () => request("/auth/logout", { method: "POST" }),

    changePassword: (passwords) =>
      request("/auth/change-password", {
        method: "POST",
        body: jsonBody(passwords),
      }),

    resetPassword: (data) =>
      request("/auth/password-reset/complete", {
        method: "POST",
        body: jsonBody(data),
      }),
  },

  areas: {
    list: (params = {}) =>
      request(`/areas?${new URLSearchParams(params)}`),

    create: (area) =>
      request("/areas", {
        method: "POST",
        body: jsonBody(area),
      }),

    update: (id, area) =>
      request(`/areas/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: jsonBody(area),
      }),

    remove: (id) =>
      request(`/areas/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  },

  checklist: {
    list: () => request("/checklist"),

    updateItem: (id, data) =>
      request(`/checklist/items/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: jsonBody(data),
      }),
  },

  inspections: {
    list: (params = {}) =>
      request(`/inspections?${new URLSearchParams(params)}`),

    detail: (id) =>
      request(`/inspections/${encodeURIComponent(id)}`),

    create: (data, images = []) => {
      const body = new FormData();
      body.append("inspection", JSON.stringify(data));
      images.forEach((image) => body.append("images", image));

      return request("/inspections", {
        method: "POST",
        body,
      });
    },
  },

  reports: {
    summary: (period) =>
      request(`/reports/summary?${new URLSearchParams(period)}`),
  },

  users: {
    list: (q = "") =>
      request(`/users?${new URLSearchParams({ q })}`),

    create: (user) =>
      request("/users", {
        method: "POST",
        body: jsonBody(user),
      }),

    update: (id, user) =>
      request(`/users/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: jsonBody(user),
      }),

    setStatus: (id, status) =>
      request(`/users/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: jsonBody({ status }),
      }),

    resetPassword: (id) =>
      request(`/users/${encodeURIComponent(id)}/reset-password`, {
        method: "POST",
      }),
  },

  // จัดการรูปโปรไฟล์
  profile: {
    get: () => request("/profile"),

    uploadImage: (image) => {
      const body = new FormData();
      body.append("image", image);

      return request("/profile/image", {
        method: "POST",
        body,
      });
    },
  },
};
