"use client";

export function BgToggle({ dark, onChange }: { dark: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: '"Satoshi", sans-serif' }}>
        {dark ? "Dark" : "Light"}
      </span>
      <button
        onClick={() => onChange(!dark)}
        style={{
          width: 40, height: 22, borderRadius: 11,
          background: dark ? "#6366f1" : "#9ca3af",
          border: "none", cursor: "pointer", position: "relative",
          transition: "background 0.2s", outline: "none",
          flexShrink: 0,
        }}
      >
        <span style={{
          position: "absolute",
          top: "50%", transform: "translateY(-50%)", left: dark ? 21 : 3,
          width: 16, height: 16, borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
          transition: "left 0.2s",
        }} />
      </button>
    </div>
  );
}
