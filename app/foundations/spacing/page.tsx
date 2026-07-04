"use client";

import { spacing } from "@/tokens";
import PageHeader from "@/components/PageHeader";
import { useDevMode } from "@/context/DevModeContext";
import { DevWrapper } from "@/components/DevTooltip";

const MAX_DISPLAY_PX = 320;
const MAX_TOKEN_PX = Math.max(...spacing.map((s) => s.px));

export default function SpacingPage() {
  const { enabled } = useDevMode();

  return (
    <>
      <PageHeader
        title="Spacing"
        description={
          enabled
            ? "Dev Mode on — hover any row to inspect its token."
            : "Spacing scale — bar width equals the token value in pixels."
        }
      />

      <div
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {/* Header row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "160px 60px 1fr",
            gap: 16,
            padding: "10px 20px",
            borderBottom: "1px solid var(--border)",
          }}
        >
          {["Token", "px", "Visual"].map((h) => (
            <span
              key={h}
              style={{
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--text-tertiary)",
              }}
            >
              {h}
            </span>
          ))}
        </div>

        {spacing.map((token, i) => {
          const barWidth =
            token.px === 0 ? 0 : Math.max(2, (token.px / MAX_TOKEN_PX) * MAX_DISPLAY_PX);

          const row = (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "160px 60px 1fr",
                gap: 16,
                alignItems: "center",
                padding: "12px 20px",
                borderBottom:
                  i < spacing.length - 1 ? "1px solid var(--border-subtle)" : "none",
                background: enabled ? "transparent" : undefined,
                transition: "background 0.1s",
              }}
              onMouseEnter={(e) => {
                if (enabled) (e.currentTarget as HTMLElement).style.background = "rgba(59,130,246,0.05)";
              }}
              onMouseLeave={(e) => {
                if (enabled) (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
            >
              <span className="mono" style={{ fontSize: 12, color: "var(--text-primary)" }}>
                {token.name}
              </span>
              <span className="mono" style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {token.px}
              </span>
              <div style={{ display: "flex", alignItems: "center" }}>
                {token.px === 0 ? (
                  <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>—</span>
                ) : (
                  <div
                    style={{
                      height: 8,
                      width: barWidth,
                      background: "var(--accent)",
                      borderRadius: 2,
                      opacity: 0.75,
                    }}
                  />
                )}
              </div>
            </div>
          );

          return (
            <div key={token.name} style={{ display: "block" }}>
              <DevWrapper
                token={{
                  cssVar: `--${token.name}`,
                  value: `${token.px}px`,
                  extra: [
                    { label: "rem",    value: `${(token.px / 16).toFixed(3).replace(/\.?0+$/, "")}rem` },
                    { label: "css",    value: `padding: var(--${token.name})` },
                    { label: "tw",     value: `p-[var(--${token.name})]` },
                    { label: "tw-gap", value: `gap-[var(--${token.name})]` },
                  ],
                }}
              >
                {row}
              </DevWrapper>
            </div>
          );
        })}
      </div>
    </>
  );
}
