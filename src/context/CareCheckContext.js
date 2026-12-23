import { createContext, useContext } from "react";

export const CareCheckContext = createContext(null);

export function useCareCheck() {
  const context = useContext(CareCheckContext);
  if (!context) throw new Error("useCareCheck must be used within CareCheckProvider");
  return context;
}
