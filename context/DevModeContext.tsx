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
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
  clearHoveredId: (id: string) => void;
  controlValues: Record<string, unknown>;
  setControlValue: (key: string, value: unknown) => void;
};

const DevModeContext = createContext<DevModeCtx>({
  enabled: false,
  toggle: () => {},
  pinnedId: null,
  pin: () => {},
  activeToken: null,
  setActiveToken: () => {},
  hoveredId: null,
  setHoveredId: () => {},
  clearHoveredId: () => {},
  controlValues: {},
  setControlValue: () => {},
});

export function DevModeProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [activeToken, setActiveToken] = useState<DevToken | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [controlValues, setControlValues] = useState<Record<string, unknown>>({});

  const toggle = useCallback(() => {
    setEnabled((v) => !v);
    setPinnedId(null);
    setActiveToken(null);
    setHoveredId(null);
  }, []);

  const pin = useCallback((id: string | null) => setPinnedId(id), []);
  const clearHoveredId = useCallback((id: string) => setHoveredId(prev => prev === id ? null : prev), []);
  const setControlValue = useCallback((key: string, value: unknown) => {
    setControlValues(prev => ({ ...prev, [key]: value }));
  }, []);

  return (
    <DevModeContext.Provider value={{ enabled, toggle, pinnedId, pin, activeToken, setActiveToken, hoveredId, setHoveredId, clearHoveredId, controlValues, setControlValue }}>
      {children}
    </DevModeContext.Provider>
  );
}

export function useDevMode() {
  return useContext(DevModeContext);
}
