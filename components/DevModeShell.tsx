"use client";

export function DevContent({ children }: { children: React.ReactNode }) {
  return (
    <main
      style={{
        flex: 1,
        overflowY: "auto",
        background: "var(--bg-base)",
        padding: "48px 56px",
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
