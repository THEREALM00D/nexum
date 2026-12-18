import { useEffect, useState } from "react";
import type { DevInstance } from "@shared/types";

/** Nexum lancé depuis les sources, sinon null (app installée, build QA). */
export function useDevInstance(): DevInstance | null {
  const [devInstance, setDevInstance] = useState<DevInstance | null>(null);

  useEffect(() => {
    window.api.app.getDevInstance().then(setDevInstance);
  }, []);

  return devInstance;
}
