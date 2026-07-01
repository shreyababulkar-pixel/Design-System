"use client";

import { useState } from "react";
import { colors, semantic } from "@/tokens";
import PageHeader from "@/components/PageHeader";
import { useDevMode } from "@/context/DevModeContext";
import { DevWrapper } from "@/components/DevTooltip";


function SwatchCard({
  name,
  hex,
  devEnabled,
}: {
  name: string;
  hex: string;
  devEnabled: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  const swatchText = luma > 140 ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.7)";

  const cssVar = `--color-${name}`;

  const card = (
    <button
      onClick={copy}
      title={devEnabled ? undefined : "Click to copy hex"}
      style={{
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        overflow: "hidden",
        cursor: "pointer",
        textAlign: "left",
        transition: "border-color 0.15s, box-shadow 0.15s",
        width: "100%",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "#444";
        if (devEnabled) (e.currentTarget as HTMLElement).style.boxShadow = "0 0 0 2px #7c3aed";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
        if (devEnabled) (e.currentTarget as HTMLElement).style.boxShadow = "none";
      }}
    >
      <div
        style={{
          background: hex,
          height: 56,
          display: "flex",
          alignItems: "flex-end",
          padding: "6px 10px",
        }}
      >
        {copied && (
          <span style={{ fontSize: 10, color: swatchText, fontWeight: 500 }}>Copied!</span>
        )}
      </div>
      <div style={{ padding: "10px 12px" }}>
        <p className="mono" style={{ fontSize: 11, color: "var(--text-primary)", fontWeight: 500 }}>
          {name}
        </p>
        <p className="mono" style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>
          {hex.toUpperCase()}
        </p>
      </div>
    </button>
  );

  return (
    <DevWrapper
      token={{
        cssVar,
        value: hex.toUpperCase(),
        extra: [
          { label: "css",  value: `color: var(${cssVar})` },
          { label: "bg",   value: `background: var(${cssVar})` },
          { label: "tw",   value: `text-[var(${cssVar})]` },
          { label: "tw-bg", value: `bg-[var(${cssVar})]` },
        ],
      }}
    >
      {card}
    </DevWrapper>
  );
}

function ColorGroup({
  title,
  swatches,
  devEnabled,
}: {
  title: string;
  swatches: { name: string; hex: string }[];
  devEnabled: boolean;
}) {
  return (
    <div style={{ marginBottom: 40 }}>
      <p
        style={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--text-tertiary)",
          marginBottom: 12,
        }}
      >
        {title}
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
          gap: 8,
        }}
      >
        {swatches.map((s) => (
          <SwatchCard key={s.name} {...s} devEnabled={devEnabled} />
        ))}
      </div>
    </div>
  );
}

export default function ColorsPage() {
  const { enabled } = useDevMode();

  return (
    <>
      <PageHeader
        title="Colors"
        description={
          enabled
            ? "Dev Mode on — hover any swatch to inspect its token and values."
            : "All color tokens. Click any swatch to copy the hex value."
        }
      />
      <ColorGroup title="Neutral" swatches={colors.neutral} devEnabled={enabled} />
      <ColorGroup title="Brand"   swatches={colors.brand}   devEnabled={enabled} />
      <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 16 }}>Semantic</p>
      {Object.entries(semantic).map(([key, swatches]) => (
        <ColorGroup key={key} title={key.charAt(0).toUpperCase() + key.slice(1)} swatches={swatches} devEnabled={enabled} />
      ))}
    </>
  );
}
