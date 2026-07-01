"use client";

import { useEffect, useState } from "react";

export function showCopyToast(text: string) {
  window.dispatchEvent(new CustomEvent("ds:copy", { detail: text }));
}

type Toast = { id: number; text: string };

export function CopyToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const handler = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      const id = Date.now();
      setToasts((prev) => [...prev, { id, text }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2000);
    };
    window.addEventListener("ds:copy", handler);
    return () => window.removeEventListener("ds:copy", handler);
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 32,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 99999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            background: "#1a1a1a",
            border: "1px solid #2a2a2a",
            borderRadius: 6,
            padding: "8px 14px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
            animation: "fadeInUp 0.15s ease",
          }}
        >
          <span style={{ color: "#22c55e", fontSize: 13 }}>✓</span>
          <span
            className="mono"
            style={{
              fontSize: 12,
              color: "#c9d1d9",
              maxWidth: 220,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {t.text}
          </span>
          <span style={{ fontSize: 11, color: "#555" }}>copied</span>
        </div>
      ))}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
