import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../auth/AuthContext.js";
import { careCheckApi } from "../auth/careCheckApi.js";
import { CareCheckContext } from "./CareCheckContext.js";

function mapInspection(inspection) {
  const statusLabels = {
    ready: "พร้อมใช้งาน",
    should_improve: "ควรปรับปรุง",
    must_improve: "ต้องปรับปรุง",
  };
  return {
    ...inspection,
    status: statusLabels[inspection.status] ?? inspection.status,
    isDemo: false,
    photos: [],
    safetyFailures: inspection.hasCriticalSafetyFailure ? [{ label: "พบรายการความปลอดภัยไม่ผ่าน" }] : [],
  };
}

export function CareCheckProvider({ children }) {
  const [snapshot, setSnapshot] = useState({ userId: null, status: "idle", areas: [], inspections: [], error: "" });
  const { user } = useContext(AuthContext);

  const load = useCallback(async () => {
    if (!user) return;
    setSnapshot((current) => ({ ...current, userId: user.id, status: "loading", error: "" }));
    try {
      const [areaResult, inspectionResult] = await Promise.all([
        careCheckApi.areas.list(),
        careCheckApi.inspections.list({ limit: "100" }),
      ]);
      setSnapshot({
        userId: user.id,
        status: "ready",
        areas: areaResult.areas,
        inspections: inspectionResult.inspections.map(mapInspection),
        error: "",
      });
    } catch (error) {
      setSnapshot({
        userId: user.id,
        status: "error",
        areas: [],
        inspections: [],
        error: error.message,
      });
    }
  }, [user]);
  useEffect(() => { load(); }, [load]);

  const addArea = useCallback(async (area) => {
    await careCheckApi.areas.create(area);
    await load();
  }, [load]);

  const updateArea = useCallback(async (id, area) => {
    await careCheckApi.areas.update(id, area);
    await load();
  }, [load]);

  const deleteArea = useCallback(async (id) => {
    await careCheckApi.areas.remove(id);
    await load();
  }, [load]);

  const saveInspection = useCallback(async (record) => {
    const result = await careCheckApi.inspections.create(
      { areaId: record.areaId, answers: record.answers, note: record.note },
      record.photos.map((photo) => photo.file)
    );
    await load();
    return result.inspection;
  }, [load]);

  const ownsSnapshot = user && snapshot.userId === user.id;
  const value = useMemo(() => ({
    areas: ownsSnapshot ? snapshot.areas : [],
    inspections: ownsSnapshot ? snapshot.inspections : [],
    loading: !ownsSnapshot || snapshot.status === "loading",
    error: ownsSnapshot ? snapshot.error : "",
    reload: load,
    addArea,
    updateArea,
    deleteArea,
    saveInspection,
  }), [ownsSnapshot, snapshot, load, addArea, updateArea, deleteArea, saveInspection]);

  return <CareCheckContext.Provider value={value}>{children}</CareCheckContext.Provider>;
}
