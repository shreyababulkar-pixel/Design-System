"use client";

import { useRef, useId, useEffect, useState } from "react";
import { useDevMode } from "@/context/DevModeContext";

export type ControlDef = {
  key: string;
  label: string;
  type: "toggle" | "text";
  defaultValue: unknown;
};

export type DevToken = {
  cssVar: string;
  value: string;
  extra?: { label: string; value: string }[];
  states?: { label: string; props: { key: string; value: string }[] }[];
  controls?: ControlDef[];
};

function DimBadge({ w, h }: { w: number; h: number }) {
  return (
    <div style={{
      background: "#3b82f6", color: "#fff",
      fontSize: 10, fontWeight: 600, fontFamily: "monospace",
      padding: "4px 8px", borderRadius: 4, lineHeight: 1.6,
      pointerEvents: "none", display: "inline-block",
      whiteSpace: "nowrap",
    }}>
      <div style={{ display: "flex", gap: 8 }}>
        <span style={{ color: "rgba(255,255,255,0.7)", minWidth: 14 }}>W</span>
        <span>{w}px</span>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <span style={{ color: "rgba(255,255,255,0.7)", minWidth: 14 }}>H</span>
        <span>{h}px</span>
      </div>
    </div>
  );
}

function PadLabel({ value }: { value: number }) {
  return (
    <span style={{
      background: "#3b82f6", color: "#fff",
      fontSize: 9, fontWeight: 700, fontFamily: "monospace",
      padding: "1px 4px", borderRadius: 2, lineHeight: 1.5,
      whiteSpace: "nowrap", pointerEvents: "none", display: "inline-block",
    }}>{value}</span>
  );
}

function layerName(cssVar: string): string {
  if (cssVar === "--input-container") return "Frame";
  if (cssVar === "--input-label") return "Label";
  if (cssVar.startsWith("--input-")) return "Input";
  return "Button";
}

export function DevWrapper({
  token,
  children,
  noInspect,
  style,
}: {
  token: DevToken;
  children: React.ReactNode;
  placement?: "below" | "right";
  noInspect?: boolean;
  style?: React.CSSProperties;
}) {
  const id = useId();
  const { enabled, toggle, pinnedId, pin, setActiveToken, hoveredId, setHoveredId, clearHoveredId } = useDevMode();
  const pinned = pinnedId === id;
  const hovered = hoveredId === id;
  const anchorRef = useRef<HTMLDivElement>(null);
  const dimsRef = useRef<{ w: number; h: number } | null>(null);
  const [gapInfo, setGapInfo] = useState<{ top: number; size: number; direction?: "row" | "column" }[] | null>(null);

  // Capture dims + gap position when pinned
  useEffect(() => {
    if (!pinned || !anchorRef.current) {
      dimsRef.current = null;
      setGapInfo(null);
      return;
    }
    const el = anchorRef.current;
    const rect = el.getBoundingClientRect();
    dimsRef.current = { w: Math.round(rect.width), h: Math.round(rect.height) };

    // Gap visualization: for both row and column flex containers
    const flexDir = (token.extra ?? []).find(e => e.label === "flex-direction")?.value;
    const gapVal = (token.extra ?? []).find(e => e.label === "gap")?.value;
    if (gapVal && (flexDir === "column" || flexDir === "row")) {
      const gapSize = parseInt(gapVal);
      const contentDiv = Array.from(el.children).find(
        c => (c as HTMLElement).style.position !== "absolute"
      ) as HTMLElement | undefined;
      const children = contentDiv
        ? Array.from(contentDiv.children).filter(c => (c as HTMLElement).style.position !== "absolute")
        : [];
      const gaps: { top: number; size: number; direction?: "row" | "column" }[] = [];
      for (let i = 0; i < children.length - 1; i++) {
        const childRect = children[i].getBoundingClientRect();
        if (flexDir === "column") {
          gaps.push({ top: Math.round(childRect.bottom - rect.top), size: gapSize, direction: "column" });
        } else {
          gaps.push({ top: Math.round(childRect.right - rect.left), size: gapSize, direction: "row" });
        }
      }
      setGapInfo(gaps.length > 0 ? gaps : null);
    }
  }, [pinned]);

  const dims = pinned ? dimsRef.current : null;

  // Parse padding
  const paddingVal = (token.extra ?? []).find(e => e.label === "padding")?.value ?? null;
  let pad = { top: 0, right: 0, bottom: 0, left: 0 };
  if (paddingVal) {
    const parts = paddingVal.replace(/px/g, "").trim().split(/\s+/).map(Number);
    if (parts.length === 1) pad = { top: parts[0], right: parts[0], bottom: parts[0], left: parts[0] };
    else if (parts.length === 2) pad = { top: parts[0], right: parts[1], bottom: parts[0], left: parts[1] };
    else pad = { top: parts[0], right: parts[1] ?? 0, bottom: parts[2] ?? parts[0], left: parts[3] ?? parts[1] ?? 0 };
  }
  const hasPad = !!paddingVal && (pad.top > 0 || pad.right > 0 || pad.bottom > 0 || pad.left > 0);

  return (
    <div
      ref={anchorRef}
      style={{ position: "relative", display: "inline-block", verticalAlign: "top", ...style }}
      onMouseOver={(e) => {
        if (noInspect) return;
        e.stopPropagation();
        setHoveredId(id);
      }}
      onMouseOut={(e) => {
        if (noInspect) return;
        e.stopPropagation();
        clearHoveredId(id);
      }}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (noInspect || target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
        e.stopPropagation();
        e.preventDefault();
        setHoveredId(null);
        if (!enabled) {
          toggle(); pin(id); setActiveToken(token);
        } else if (pinned) {
          pin(null); setActiveToken(null);
        } else {
          pin(id); setActiveToken(token);
        }
      }}
    >
      {/* Hover highlight — only the deepest hovered layer */}
      {hovered && !pinned && (
        <div style={{
          position: "absolute", inset: -2,
          border: "1px dashed rgba(59,130,246,0.7)",
          borderRadius: 4, pointerEvents: "none", zIndex: 10,
        }} />
      )}

      {/* Selection border */}
      {pinned && (
        <div style={{
          position: "absolute", inset: -2,
          border: "2px solid #3b82f6",
          borderRadius: 4, pointerEvents: "none", zIndex: 10,
        }} />
      )}

      {/* Gap stripes between flex children */}
      {pinned && gapInfo && gapInfo.map((g, i) => (
        <div key={i} style={{
          position: "absolute",
          ...(g.direction === "row"
            ? { top: 0, left: g.top, width: g.size, height: "100%" }
            : { top: g.top, left: 0, width: "100%", height: g.size }),
          background: "repeating-linear-gradient(45deg, rgba(236,72,153,0.8) 0px, rgba(236,72,153,0.8) 2px, rgba(236,72,153,0.3) 2px, rgba(236,72,153,0.3) 6px)",
          outline: "1px solid rgba(236,72,153,0.9)",
          pointerEvents: "none",
          zIndex: 15,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <span style={{
            background: "#ec4899", color: "#fff",
            fontSize: 9, fontWeight: 700, fontFamily: "monospace",
            padding: "1px 5px", borderRadius: 3, lineHeight: 1.5,
            position: g.direction === "row" ? "absolute" : undefined,
            top: g.direction === "row" ? -18 : undefined,
            whiteSpace: "nowrap",
          }}>{g.size}</span>
        </div>
      ))}

      {/* Padding hatch — only in padding zones, not over content */}
      {pinned && hasPad && (() => {
        const hatch = "repeating-linear-gradient(45deg, rgba(59,130,246,0.28) 0px, rgba(59,130,246,0.28) 2px, rgba(59,130,246,0.08) 2px, rgba(59,130,246,0.08) 7px)";
        const base: React.CSSProperties = { position: "absolute", pointerEvents: "none", zIndex: 9, background: hatch };
        return (
          <>
            {pad.top    > 0 && <div style={{ ...base, top: 0,    left: 0,          right: 0,           height: pad.top }} />}
            {pad.bottom > 0 && <div style={{ ...base, bottom: 0, left: 0,          right: 0,           height: pad.bottom }} />}
            {pad.left   > 0 && <div style={{ ...base, left: 0,   top: pad.top,     bottom: pad.bottom, width: pad.left }} />}
            {pad.right  > 0 && <div style={{ ...base, right: 0,  top: pad.top,     bottom: pad.bottom, width: pad.right }} />}
          </>
        );
      })()}

      {children}

      {/* Padding edge labels — centered in each padding zone */}
      {pinned && hasPad && (
        <>
          {pad.top > 0 && (
            <div style={{ position: "absolute", top: pad.top / 2, left: "50%", transform: "translate(-50%, -50%)", zIndex: 20, pointerEvents: "none" }}>
              <PadLabel value={pad.top} />
            </div>
          )}
          {pad.bottom > 0 && (
            <div style={{ position: "absolute", bottom: pad.bottom / 2, left: "50%", transform: "translate(-50%, 50%)", zIndex: 20, pointerEvents: "none" }}>
              <PadLabel value={pad.bottom} />
            </div>
          )}
          {pad.left > 0 && (
            <div style={{ position: "absolute", left: pad.left / 2, top: "50%", transform: "translate(-50%, -50%)", zIndex: 20, pointerEvents: "none" }}>
              <PadLabel value={pad.left} />
            </div>
          )}
          {pad.right > 0 && (
            <div style={{ position: "absolute", right: pad.right / 2, top: "50%", transform: "translate(50%, -50%)", zIndex: 20, pointerEvents: "none" }}>
              <PadLabel value={pad.right} />
            </div>
          )}
        </>
      )}

    </div>
  );
}
