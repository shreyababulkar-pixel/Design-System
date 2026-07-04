"use client";

import { radius } from "@/tokens";
import PageHeader from "@/components/PageHeader";
import { useDevMode } from "@/context/DevModeContext";
import { DevWrapper } from "@/components/DevTooltip";

export default function RadiusPage() {
  const { enabled } = useDevMode();

  return (
    <>
      <PageHeader
        title="Radius"
        description={
          enabled
            ? "Dev Mode on — hover any card to inspect its border-radius token."
            : "Border radius tokens — each box demonstrates the applied radius."
        }
      />

<div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: 12,
        }}
      >
        {radius.filter(t => t.px !== 9999).map((token) => {
          const displayRadius = Math.min(token.px, 48);
          const rawValue = token.px === 9999 ? "9999px" : `${token.px}px`;

          const card = (
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "20px 16px",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 16,
                transition: "border-color 0.15s",
              }}
              onMouseEnter={(e) => {
                if (enabled) (e.currentTarget as HTMLElement).style.background = "var(--bg-elevated)";
              }}
              onMouseLeave={(e) => {
                if (enabled) (e.currentTarget as HTMLElement).style.background = "var(--bg-surface)";
              }}
            >
              {(() => {
                const W = 120, H = 64, r = displayRadius, col = "#4338ca";
                return (
                  <svg width="100%" height="64" viewBox={`0 0 ${W} ${H}`}>
                    <rect x="1" y="1" width={W-2} height={H-2} rx={r} ry={r}
                      fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.2)" strokeWidth="1" />
                    {token.px !== 9999 && (() => {
                      const a = 10; // fixed arm length on each side
                      return <>
                        {/* top-left */}
                        <path d={`M ${1+r+a} 1 L ${1+r} 1 A ${r} ${r} 0 0 0 1 ${1+r} L 1 ${1+r+a}`}
                          fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        {/* top-right */}
                        <path d={`M ${W-1-r-a} 1 L ${W-1-r} 1 A ${r} ${r} 0 0 1 ${W-1} ${1+r} L ${W-1} ${1+r+a}`}
                          fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        {/* bottom-left */}
                        <path d={`M 1 ${H-1-r-a} L 1 ${H-1-r} A ${r} ${r} 0 0 0 ${1+r} ${H-1} L ${1+r+a} ${H-1}`}
                          fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        {/* bottom-right */}
                        <path d={`M ${W-1} ${H-1-r-a} L ${W-1} ${H-1-r} A ${r} ${r} 0 0 1 ${W-1-r} ${H-1} L ${W-1-r-a} ${H-1}`}
                          fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </>;
                    })()}
                  </svg>
                );
              })()}
              <div>
                <p className="mono" style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 500 }}>
                  {token.name}
                </p>
                <p className="mono" style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>
                  {rawValue}
                </p>
              </div>
            </div>
          );

          return (
            <DevWrapper
              key={token.name}
              token={{
                cssVar: `--${token.name}`,
                value: rawValue,
                extra: [
                  { label: "css", value: `border-radius: var(--${token.name})` },
                  { label: "tw",  value: `rounded-[var(--${token.name})]` },
                ],
              }}
            >
              {card}
            </DevWrapper>
          );
        })}
      </div>
    </>
  );
}
