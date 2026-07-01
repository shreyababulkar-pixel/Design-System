"use client";

import { useDevMode } from "@/context/DevModeContext";

export default function DevModeToggle({ hideLabel }: { hideLabel?: boolean } = {}) {
  const { enabled, toggle } = useDevMode();

  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      {!hideLabel && (
        <span style={{ fontSize: 12, fontWeight: 500, color: enabled ? "var(--text-primary)" : "var(--text-secondary)", transition: "color 0.15s" }}>
          Dev Mode
        </span>
      )}

      {/* Track */}
      <div
        onClick={toggle}
        style={{
          position: "relative",
          width: 36,
          height: 20,
          borderRadius: 10,
          background: enabled ? "#7c3aed" : "var(--bg-elevated)",
          border: `1px solid ${enabled ? "#7c3aed" : "var(--border)"}`,
          transition: "background 0.2s, border-color 0.2s",
          flexShrink: 0,
        }}
      >
        {/* Thumb */}
        <div
          style={{
            position: "absolute",
            top: 2,
            left: enabled ? 16 : 2,
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.4)",
            transition: "left 0.2s",
          }}
        />
      </div>
    </label>
  );
}
