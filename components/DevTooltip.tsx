"use client";

import { useRef, useId } from "react";
import { useDevMode } from "@/context/DevModeContext";

export type DevToken = {
  cssVar: string;
  value: string;
  extra?: { label: string; value: string }[];
  states?: { label: string; props: { key: string; value: string }[] }[];
};

export function DevWrapper({
  token,
  children,
  noInspect,
}: {
  token: DevToken;
  children: React.ReactNode;
  placement?: "below" | "right";
  noInspect?: boolean;
}) {
  const id = useId();
  const { enabled, toggle, pinnedId, pin, setActiveToken, activeToken } = useDevMode();
  const pinned = pinnedId === id;
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={anchorRef}
      style={{ position: "relative" }}
      onMouseEnter={() => {}}
      onMouseLeave={() => {}}
      onClickCapture={(e) => {
        const target = e.target as HTMLElement;
        const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
        if (noInspect || isInput) return;
        if (anchorRef.current?.contains(target)) {
          e.stopPropagation();
          e.preventDefault();
          if (!enabled) {
            toggle();
            pin(id);
            setActiveToken(token);
          } else if (pinned) {
            pin(null);
            setActiveToken(null);
          } else {
            pin(id);
            setActiveToken(token);
          }
        }
      }}
    >
      {children}
    </div>
  );
}
