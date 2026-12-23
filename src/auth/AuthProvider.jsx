
import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import { CareCheckApiError, careCheckApi } from "./careCheckApi.js";

export default function AuthProvider({ children }) {
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  const acceptSession = useCallback(async (result) => {
    let nextUser = result.user;

    // โหลดข้อมูลโปรไฟล์และรูปภาพจาก Backend
    try {
      const profileResult = await careCheckApi.profile.get();

      nextUser = {
        ...result.user,
        profileImage: profileResult?.profile?.profileImage ?? null,
      };
    } catch {
      // หากโหลดรูปไม่สำเร็จ ให้ระบบ Login ยังทำงานได้ตามปกติ
    }

    setUser(nextUser);
    setError("");
    setStatus("authenticated");

    return nextUser;
  }, []);

  const rejectSession = useCallback((requestError) => {
    setUser(null);

    if (
      requestError instanceof CareCheckApiError &&
      requestError.status === 401
    ) {
      setStatus("unauthenticated");
      setError("");
      return null;
    }

    setStatus("error");
    setError(requestError.message);
    return null;
  }, []);

  const refresh = useCallback(async () => {
    try {
      return await acceptSession(await careCheckApi.auth.me());
    } catch (requestError) {
      return rejectSession(requestError);
    }
  }, [acceptSession, rejectSession]);

  useEffect(() => {
    careCheckApi.auth.me()
      .then(acceptSession)
      .catch(rejectSession);
  }, [acceptSession, rejectSession]);

  const login = useCallback(async (portal, credentials) => {
    const result = await careCheckApi.auth.login(portal, credentials);
    return acceptSession(result);
  }, [acceptSession]);

  const logout = useCallback(async () => {
    await careCheckApi.auth.logout();
    setUser(null);
    setError("");
    setStatus("unauthenticated");
  }, []);

  const changePassword = useCallback(async (passwords) => {
    await careCheckApi.auth.changePassword(passwords);

    setUser((current) =>
      current ? { ...current, mustChangePassword: false } : current
    );
  }, []);

  const resetPassword = useCallback(async (data) => {
    const result = await careCheckApi.auth.resetPassword(data);

    setUser(null);
    setError("");
    setStatus("unauthenticated");

    return result;
  }, []);

  const value = useMemo(
    () => ({
      status,
      user,
      error,
      login,
      logout,
      refresh,
      changePassword,
      resetPassword,
    }),
    [
      status,
      user,
      error,
      login,
      logout,
      refresh,
      changePassword,
      resetPassword,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
