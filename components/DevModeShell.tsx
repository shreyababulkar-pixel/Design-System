"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useDevMode } from "@/context/DevModeContext";

export function DevContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { enabled, toggle, pin, setActiveToken, pinnedId, setHoveredId } = useDevMode();
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return; }
    if (enabled) toggle();
    pin(null);
    setActiveToken(null);
  }, [pathname]);

  return (
    <main
      style={{
        flex: 1,
        overflowY: "auto",
        overflowX: "hidden",
        background: "var(--bg-base)",
        padding: "48px 56px",
      }}
      onClick={() => {
        if (enabled && pinnedId) {
          pin(null);
          setActiveToken(null);
          setHoveredId(null);
        }
      }}
    >
      {children}
    </main>
  );
}

// Float toggle removed — toggle lives in DevPanel header now
export function DevModeFloat() {
  return null;
}
