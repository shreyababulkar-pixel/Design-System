"use client";

import { useState } from "react";
import { typography } from "@/tokens";
import PageHeader from "@/components/PageHeader";
import { useDevMode } from "@/context/DevModeContext";
import { DevWrapper } from "@/components/DevTooltip";

const FONT_STACK: Record<string, string> = {
  "Satoshi":            '"Satoshi", -apple-system, sans-serif',
  "Cormorant Garamond": '"Cormorant Garamond", Georgia, serif',
};

const WEIGHT_LABEL: Record<number, string> = {
  400: "Regular/400",
  500: "Medium/500",
  600: "SemiBold/600",
  700: "Bold/700",
};

const FONTS = ["Satoshi", "Cormorant Garamond"] as const;
type FontName = typeof FONTS[number];

// Only show Paragraphs for Satoshi; show all groups for Cormorant
const HIDDEN_GROUPS: Partial<Record<FontName, string[]>> = {
  "Satoshi": ["Subheadings", "Buttons"],
};

function MetaChip({ label, value }: { label: string; value: string }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "5px 10px", borderRadius: 6,
      border: "1px solid var(--border)", background: "var(--bg-surface)",
    }}>
      <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-tertiary)", whiteSpace: "nowrap" }}>
        {label}:
      </span>
      <span className="mono" style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap" }}>
        {value}
      </span>
    </div>
  );
}

export default function TypographyPage() {
  const { enabled } = useDevMode();
  const [activeFont, setActiveFont] = useState<FontName>("Satoshi");

  const steps = typography.filter(s => {
    if (s.font !== activeFont) return false;
    const hidden = HIDDEN_GROUPS[activeFont as FontName] ?? [];
    return !hidden.includes(s.group);
  });

  // Group steps by group name
  const groups = steps.reduce<Record<string, typeof steps>>((acc, step) => {
    (acc[step.group] ??= []).push(step);
    return acc;
  }, {});

  const fontFamily = FONT_STACK[activeFont];

  return (
    <>
      <PageHeader
        title="Typography"
        description={
          enabled
            ? "Dev Mode on — click any type sample to inspect its CSS properties."
            : "Type scale — two typefaces, each rendered at its actual size."
        }
      />

      {/* Font tabs */}
      <div style={{ display: "inline-flex", gap: 2, marginBottom: 32, background: "var(--bg-surface)", borderRadius: 10, padding: 3, border: "1px solid var(--border)" }}>
        {FONTS.map(font => (
          <button
            key={font}
            onClick={() => setActiveFont(font)}
            style={{
              height: 30, padding: "0 14px", borderRadius: 7, border: "none", cursor: "pointer",
              background: activeFont === font ? "var(--bg-elevated)" : "transparent",
              color: activeFont === font ? "var(--text-primary)" : "var(--text-tertiary)",
              fontSize: 13, fontWeight: activeFont === font ? 500 : 400,
              fontFamily: '"Satoshi", sans-serif',
              transition: "all 0.1s",
            }}
          >
            {font}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        {Object.entries(groups).map(([groupName, groupSteps]) => (
          <div key={groupName}>
            {Object.keys(groups).length > 1 && (
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 2 }}>
                {groupName}
              </p>
            )}

            <div style={{ display: "flex", flexDirection: "column" }}>
              {groupSteps.map((step, i) => {
                const cssVar = `--type-${step.name.toLowerCase().replace(/[\s/]+/g, "-").replace(/-+/g, "-")}`;

                const row = (
                  <div
                    style={{
                      padding: "20px 16px", margin: "0 -16px",
                      borderBottom: i < groupSteps.length - 1 ? "1px solid var(--border-subtle)" : "none",
                      borderRadius: 8, cursor: enabled ? "pointer" : "default", transition: "background 0.1s",
                    }}
                    onMouseEnter={e => { if (enabled) (e.currentTarget as HTMLElement).style.background = "var(--bg-surface)"; }}
                    onMouseLeave={e => { if (enabled) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                  >
                    <p style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 8, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                      {step.name}
                    </p>
                    <p style={{
                      fontFamily,
                      fontStyle: step.italic ? "italic" : "normal",
                      fontSize: step.size,
                      lineHeight: `${step.lineHeight}px`,
                      fontWeight: step.weight,
                      letterSpacing: step.letterSpacing,
                      textTransform: step.uppercase ? "uppercase" : "none",
                      color: "var(--text-primary)",
                      marginBottom: 12,
                    }}>
                      {step.sample}
                    </p>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <MetaChip label="Weight"   value={WEIGHT_LABEL[step.weight] ?? String(step.weight)} />
                      <MetaChip label="Size"     value={`${step.size}px`} />
                      <MetaChip label="Line"     value={`${step.lineHeight}px`} />
                      <MetaChip label="Tracking" value={step.letterSpacing === 0 ? "0px" : `${step.letterSpacing}px`} />
                      {step.uppercase && <MetaChip label="Transform" value="uppercase" />}
                    </div>
                  </div>
                );

                return (
                  <DevWrapper
                    key={step.name}
                    placement="right"
                    token={{
                      cssVar,
                      value: `${step.size}px / ${step.lineHeight}px`,
                      extra: [
                        { label: "font-family",    value: fontFamily },
                        { label: "font-size",      value: `${step.size}px` },
                        { label: "font-weight",    value: String(step.weight) },
                        { label: "line-height",    value: `${step.lineHeight}px` },
                        { label: "letter-spacing", value: `${step.letterSpacing}px` },
                        ...(step.italic    ? [{ label: "font-style",     value: "italic" }]    : []),
                        ...(step.uppercase ? [{ label: "text-transform", value: "uppercase" }] : []),
                      ],
                    }}
                  >
                    {row}
                  </DevWrapper>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
