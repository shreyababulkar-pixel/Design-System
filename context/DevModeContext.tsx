"use client";

import { createContext, useContext, useState, useCallback } from "react";
import type { DevToken } from "@/components/DevTooltip";

type DevModeCtx = {
  enabled: boolean;
  toggle: () => void;
  pinnedId: string | null;
  pin: (id: string | null) => void;
  activeToken: DevToken | null;
  setActiveToken: (t: DevToken | null) => void;
};

const DevModeContext = createContext<DevModeCtx>({
  enabled: false,
  toggle: () => {},
  pinnedId: null,
  pin: () => {},
  activeToken: null,
  setActiveToken: () => {},
});

export function DevModeProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [activeToken, setActiveToken] = useState<DevToken | null>(null);

  const toggle = useCallback(() => {
    setEnabled((v) => !v);
    setPinnedId(null);
    setActiveToken(null);
  }, []);

  const pin = useCallback((id: string | null) => setPinnedId(id), []);

  return (
    <DevModeContext.Provider value={{ enabled, toggle, pinnedId, pin, activeToken, setActiveToken }}>
      {children}
    </DevModeContext.Provider>
  );
}

export function useDevMode() {
  return useContext(DevModeContext);
}
