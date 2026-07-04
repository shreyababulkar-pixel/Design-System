"use client";

import { useState, useRef } from "react";
import { DevWrapper } from "@/components/DevTooltip";
import { useDevMode } from "@/context/DevModeContext";
import { BgToggle } from "@/components/BgToggle";

// ─── Icons ────────────────────────────────────────────────────────────────────
function IPlus({ s = 13 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 3v10M3 8h10"/></svg>;
}
function IArrow({ s = 13, dir = "right" }: { s?: number; dir?: "left" | "right" }) {
  return dir === "left"
    ? <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13 8H3M7 12l-4-4 4-4"/></svg>
    : <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>;
}
function ITrash({ s = 13 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9h8l1-9"/></svg>;
}

// ─── Types ────────────────────────────────────────────────────────────────────
type VariantKey = "primary" | "secondary" | "ghost" | "destructive" | "pastel" | "success" | "warning";
type SizeKey = "sm" | "md" | "lg";
type IconPos = "none" | "left" | "right";
type StateKey = "default" | "hover" | "focused" | "clicked" | "disabled";

// ─── Styles ───────────────────────────────────────────────────────────────────
const DEFS: Record<VariantKey, {
  label: string;
  default: React.CSSProperties;
  hover: React.CSSProperties;
  focused: React.CSSProperties;
  clicked: React.CSSProperties;
  disabled: React.CSSProperties;
  tokenCssVar: string;
  tokenValue: string;
}> = {
  primary:     { label: "Primary",
    default:  { background: "#6366f1", color: "#fff" },
    hover:    { background: "#4f46e5", color: "#fff" },
    focused:  { background: "#6366f1", color: "#fff", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "#4338ca", color: "#fff" },
    disabled: { background: "#2a2a2a", color: "#888", cursor: "not-allowed" },
    tokenCssVar: "--accent", tokenValue: "#6366f1" },
  secondary:   { label: "Secondary",
    default:  { background: "transparent", color: "#6366f1", border: "1px solid #6366f1" },
    hover:    { background: "rgba(99,102,241,0.08)", color: "#6366f1", border: "1px solid #6366f1" },
    focused:  { background: "transparent", color: "#6366f1", border: "1px solid #6366f1", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(99,102,241,0.15)", color: "#4f46e5", border: "1px solid #4f46e5" },
    disabled: { background: "transparent", color: "#555", border: "1px solid #333", cursor: "not-allowed" },
    tokenCssVar: "--btn-secondary-border", tokenValue: "#6366f1" },
  ghost:       { label: "Ghost",
    default:  { background: "transparent", color: "#888", border: "1px solid #2a2a2a" },
    hover:    { background: "rgba(255,255,255,0.04)", color: "#ddd", border: "1px solid #2a2a2a" },
    focused:  { background: "transparent", color: "#888", border: "1px solid #2a2a2a", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(255,255,255,0.07)", color: "#ddd", border: "1px solid #3a3a3a" },
    disabled: { background: "transparent", color: "#333", border: "1px solid #1f1f1f", cursor: "not-allowed" },
    tokenCssVar: "--btn-ghost-border", tokenValue: "#2a2a2a" },
  destructive: { label: "Destructive",
    default:  { background: "#2a0a0a", color: "#f87171", border: "1px solid #4a1515" },
    hover:    { background: "#3f0f0f", color: "#fca5a5", border: "1px solid #7f1d1d" },
    focused:  { background: "#2a0a0a", color: "#f87171", border: "1px solid #4a1515", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "#5a1a1a", color: "#fecaca", border: "1px solid #7f1d1d" },
    disabled: { background: "#2a2a2a", color: "#888", cursor: "not-allowed" },
    tokenCssVar: "--btn-destructive-bg", tokenValue: "#2a0a0a" },
  pastel:      { label: "Pastel",
    default:  { background: "rgba(99,102,241,0.12)", color: "#4f46e5" },
    hover:    { background: "rgba(99,102,241,0.18)", color: "#4f46e5" },
    focused:  { background: "rgba(99,102,241,0.12)", color: "#4f46e5", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(99,102,241,0.24)", color: "#4338ca" },
    disabled: { background: "#2a2a2a", color: "#888", cursor: "not-allowed" },
    tokenCssVar: "--accent-subtle", tokenValue: "rgba(99,102,241,0.12)" },
  success:     { label: "Success",
    default:  { background: "rgba(16,185,129,0.12)", color: "#047857" },
    hover:    { background: "rgba(16,185,129,0.18)", color: "#047857" },
    focused:  { background: "rgba(16,185,129,0.12)", color: "#047857", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(16,185,129,0.24)", color: "#065F46" },
    disabled: { background: "#2a2a2a", color: "#888", cursor: "not-allowed" },
    tokenCssVar: "--btn-success-bg", tokenValue: "rgba(16,185,129,0.12)" },
  warning:     { label: "Warning",
    default:  { background: "rgba(245,158,11,0.12)", color: "#B45309" },
    hover:    { background: "rgba(245,158,11,0.18)", color: "#B45309" },
    focused:  { background: "rgba(245,158,11,0.12)", color: "#B45309", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(245,158,11,0.24)", color: "#92400E" },
    disabled: { background: "#2a2a2a", color: "#888", cursor: "not-allowed" },
    tokenCssVar: "--btn-warning-bg", tokenValue: "rgba(245,158,11,0.12)" },
};

const DEFS_LIGHT: typeof DEFS = {
  primary:     { label: "Primary",
    default:  { background: "#6366f1", color: "#fff" },
    hover:    { background: "#4f46e5", color: "#fff" },
    focused:  { background: "#6366f1", color: "#fff", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "#4338ca", color: "#fff" },
    disabled: { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" },
    tokenCssVar: "--accent", tokenValue: "#6366f1" },
  secondary:   { label: "Secondary",
    default:  { background: "transparent", color: "#6366f1", border: "1px solid #6366f1" },
    hover:    { background: "rgba(99,102,241,0.06)", color: "#6366f1", border: "1px solid #6366f1" },
    focused:  { background: "transparent", color: "#6366f1", border: "1px solid #6366f1", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(99,102,241,0.12)", color: "#4f46e5", border: "1px solid #4f46e5" },
    disabled: { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" },
    tokenCssVar: "--btn-secondary-border", tokenValue: "#6366f1" },
  ghost:       { label: "Ghost",
    default:  { background: "transparent", color: "#555", border: "1px solid #e5e7eb" },
    hover:    { background: "rgba(0,0,0,0.04)", color: "#111", border: "1px solid #d1d5db" },
    focused:  { background: "transparent", color: "#555", border: "1px solid #e5e7eb", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(0,0,0,0.07)", color: "#111", border: "1px solid #d1d5db" },
    disabled: { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" },
    tokenCssVar: "--btn-ghost-border", tokenValue: "#e5e7eb" },
  destructive: { label: "Destructive",
    default:  { background: "#ef4444", color: "#fff" },
    hover:    { background: "#dc2626", color: "#fff" },
    focused:  { background: "#ef4444", color: "#fff", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "#b91c1c", color: "#fff" },
    disabled: { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" },
    tokenCssVar: "--btn-destructive-bg", tokenValue: "#ef4444" },
  pastel:      { label: "Pastel",
    default:  { background: "rgba(99,102,241,0.1)", color: "#4f46e5" },
    hover:    { background: "rgba(99,102,241,0.16)", color: "#4f46e5" },
    focused:  { background: "rgba(99,102,241,0.1)", color: "#4f46e5", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(99,102,241,0.22)", color: "#4338ca" },
    disabled: { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" },
    tokenCssVar: "--accent-subtle", tokenValue: "rgba(99,102,241,0.1)" },
  success:     { label: "Success",
    default:  { background: "rgba(16,185,129,0.1)", color: "#047857" },
    hover:    { background: "rgba(16,185,129,0.16)", color: "#047857" },
    focused:  { background: "rgba(16,185,129,0.1)", color: "#047857", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(16,185,129,0.22)", color: "#065F46" },
    disabled: { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" },
    tokenCssVar: "--btn-success-bg", tokenValue: "rgba(16,185,129,0.1)" },
  warning:     { label: "Warning",
    default:  { background: "rgba(245,158,11,0.1)", color: "#B45309" },
    hover:    { background: "rgba(245,158,11,0.16)", color: "#B45309" },
    focused:  { background: "rgba(245,158,11,0.1)", color: "#B45309", outline: "2px solid #6366f1", outlineOffset: "2px" },
    clicked:  { background: "rgba(245,158,11,0.22)", color: "#92400E" },
    disabled: { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" },
    tokenCssVar: "--btn-warning-bg", tokenValue: "rgba(245,158,11,0.1)" },
};

const SIZE_STYLES: Record<SizeKey, { padding: string; fontSize: number; borderRadius: number }> = {
  sm: { padding: "6px 12px",  fontSize: 12, borderRadius: 9999 },
  md: { padding: "8px 16px",  fontSize: 13, borderRadius: 9999 },
  lg: { padding: "10px 18px", fontSize: 14, borderRadius: 9999 },
};

const BASE: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  gap: 8, fontFamily: '"Satoshi", -apple-system, sans-serif', fontWeight: 500,
  border: "none", whiteSpace: "nowrap", cursor: "pointer",
};

// ─── Chip ─────────────────────────────────────────────────────────────────────
function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      height: 26, padding: "0 10px", borderRadius: 6, border: "none",
      background: active ? "var(--bg-elevated)" : "transparent",
      color: "#ffffff",
      fontSize: 12, fontWeight: active ? 500 : 400,
      opacity: active ? 1 : 0.6,
      cursor: "pointer", fontFamily: '"Satoshi", sans-serif',
      transition: "all 0.1s",
    }}>{label}</button>
  );
}

// ─── Pill toggle group ─────────────────────────────────────────────────────────
function ControlGroup({ label, options, value, onChange }: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>{label}</span>
      <div style={{ display: "flex", gap: 2, background: "var(--bg-base)", borderRadius: 8, padding: 3, border: "1px solid var(--border)" }}>
        {options.map((o) => <Chip key={o} label={o} active={value === o} onClick={() => onChange(o)} />)}
      </div>
    </div>
  );
}

// ─── Raw button ───────────────────────────────────────────────────────────────
const DISABLED_LIGHT: React.CSSProperties = { background: "#e5e7eb", color: "#9ca3af", cursor: "not-allowed" };

function RawBtn({ variantKey, size, iconPos, stateOverride, label, darkMode = true, noInspect }: {
  variantKey: VariantKey;
  size: SizeKey;
  iconPos: IconPos;
  stateOverride?: StateKey;
  label?: string;
  darkMode?: boolean;
  noInspect?: boolean;
}) {
  const { enabled } = useDevMode();
  const [hs, setHs] = useState<StateKey>("default");
  const mouseDownRef = useRef(false);
  const def = (darkMode ? DEFS : DEFS_LIGHT)[variantKey];
  const sz = SIZE_STYLES[size];
  const isDisabled = stateOverride === "disabled";
  const s = stateOverride ? def[stateOverride] : (def[hs] ?? def.default);

  const icon = iconPos !== "none" ? <IArrow dir={iconPos === "left" ? "left" : "right"} /> : null;

  const btnEl = (
    <button
      onMouseEnter={() => !isDisabled && !stateOverride && setHs("hover")}
      onMouseLeave={() => !isDisabled && !stateOverride && setHs("default")}
      onFocus={() => { if (!isDisabled && !stateOverride && !mouseDownRef.current) setHs("focused"); }}
      onBlur={() => !isDisabled && !stateOverride && setHs("default")}
      onMouseDown={() => { mouseDownRef.current = true; if (!isDisabled && !stateOverride) setHs("clicked"); }}
      onMouseUp={() => { mouseDownRef.current = false; if (!isDisabled && !stateOverride) setHs("hover"); }}
      style={{
        ...BASE, ...sz, ...s,
        transition: "background 0.12s, border-color 0.12s, color 0.12s, transform 0.1s, box-shadow 0.1s",
        transform: hs === "clicked" && !stateOverride ? "scale(0.95)" : hs === "hover" && !stateOverride ? "scale(1.02)" : "scale(1)",
      }}
    >
      {iconPos === "left" && icon}
      <span>{label ?? "Button label"}</span>
      {iconPos === "right" && icon}
    </button>
  );

  const btn = btnEl;

  const stateProps = stateOverride
    ? Object.entries(def[stateOverride] as Record<string, unknown>).map(([k, v]) => ({ label: k, value: String(v) }))
    : Object.entries(def.default).map(([k, v]) => ({ label: k, value: String(v) }));

  const layoutProps = [
    { label: "display",          value: "flex" },
    { label: "flex-direction",   value: "row" },
    { label: "padding",          value: `${sz.padding}` },
    { label: "justify-content",  value: "center" },
    { label: "align-items",      value: "center" },
    { label: "gap",              value: "8px" },
    { label: "border-radius",    value: `${sz.borderRadius}px` },
  ];

  return (
    <DevWrapper noInspect={noInspect} token={{
      cssVar: def.tokenCssVar,
      value: stateOverride ? `${def.label} · ${stateOverride}` : def.tokenValue,
      extra: [{ label: "__previewBg", value: darkMode ? "#111" : "#fff" }, ...layoutProps, ...stateProps],
      states: (["default","hover","focused","clicked","disabled"] as StateKey[]).map((sk) => ({
        label: sk.charAt(0).toUpperCase() + sk.slice(1),
        props: Object.entries(def[sk] as Record<string, unknown>).map(([k, v]) => ({ key: k, value: String(v) })),
      })),
    }}>{btn}</DevWrapper>
  );
}

// ─── Props table ──────────────────────────────────────────────────────────────
const PROPS_TABLE = [
  { prop: "variant",  type: "VariantKey",        default: '"primary"', desc: "Visual style of the button" },
  { prop: "size",     type: '"sm" | "md" | "lg"', default: '"md"',     desc: "Height and padding scale" },
  { prop: "icon",     type: '"none" | "left" | "right"', default: '"none"', desc: "Icon position relative to label" },
  { prop: "disabled", type: "boolean",            default: "false",    desc: "Prevents interaction, reduces opacity" },
  { prop: "onClick",  type: "() => void",         default: "—",        desc: "Click handler" },
  { prop: "style",    type: "CSSProperties",      default: "—",        desc: "Override styles (e.g. full width)" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ButtonPage() {
  const [variant, setVariant] = useState<VariantKey>("primary");
  const [size, setSize]       = useState<SizeKey>("md");
  const [iconPos, setIconPos] = useState<IconPos>("none");
  const [state, setState]     = useState<StateKey | "live">("live");
  const [darkBg, setDarkBg]   = useState(true);
  const [statesSize, setStatesSize] = useState<SizeKey>("md");
  const [statesIcon, setStatesIcon] = useState<IconPos>("left");

  const variants   = Object.keys(DEFS) as VariantKey[];
  const sizes      = ["sm", "md"] as SizeKey[];
  const iconOpts   = ["none", "left", "right"] as IconPos[];
  const stateOpts  = ["live", "default", "hover", "focused", "clicked", "disabled"] as const;

  return (
    <div style={{ paddingBottom: 120 }}>

      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 8 }}>Components</p>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--text-primary)" }}>Button</h1>
              <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}>Stable</span>
            </div>
          </div>
          <div style={{ paddingTop: 4 }}>
            <BgToggle dark={darkBg} onChange={setDarkBg} />
          </div>
        </div>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.7 }}>
          Buttons trigger actions and navigate users through flows. Choose the variant based on action importance.
        </p>
      </div>

      {/* ── Interactive playground ── */}
      <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Playground</p>
      <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden", marginBottom: 40 }}>

        {/* Controls bar */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "16px", borderBottom: "1px solid var(--border)",
          background: "var(--bg-elevated)",
        }}>
          <div style={{ display: "flex", gap: 1, background: "var(--bg-base)", borderRadius: 8, padding: 3, border: "1px solid var(--border)" }}>
            {variants.map(v => <Chip key={v} label={DEFS[v].label} active={variant === v} onClick={() => setVariant(v)} />)}
          </div>
          <span style={{ width: 1, height: 16, background: "var(--border)", flexShrink: 0 }} />
          <div style={{ display: "flex", gap: 1, background: "var(--bg-base)", borderRadius: 8, padding: 3, border: "1px solid var(--border)" }}>
            {sizes.map(s => <Chip key={s} label={s} active={size === s} onClick={() => setSize(s as SizeKey)} />)}
          </div>
          <span style={{ width: 1, height: 16, background: "var(--border)", flexShrink: 0 }} />
          <div style={{ display: "flex", gap: 1, background: "var(--bg-base)", borderRadius: 8, padding: 3, border: "1px solid var(--border)" }}>
            {iconOpts.map(o => <Chip key={o} label={o} active={iconPos === o} onClick={() => setIconPos(o as IconPos)} />)}
          </div>
        </div>

        {/* Live preview */}
        <div style={{
          minHeight: 160, display: "flex", alignItems: "center", justifyContent: "center",
          gap: 16, padding: 40,
          background: darkBg ? "#111" : "#fff",
        }}>
          <RawBtn variantKey={variant} size={size} iconPos={iconPos} stateOverride={state === "live" ? undefined : state} darkMode={darkBg} noInspect />
        </div>
      </div>

      {/* ── All states ── */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>States</p>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ display: "flex", gap: 1, background: "var(--bg-surface)", borderRadius: 8, padding: 3, border: "1px solid var(--border)" }}>
              {(["sm","md"] as SizeKey[]).map(s => (
                <Chip key={s} label={s} active={statesSize === s} onClick={() => setStatesSize(s)} />
              ))}
            </div>
            <div style={{ display: "flex", gap: 1, background: "var(--bg-surface)", borderRadius: 8, padding: 3, border: "1px solid var(--border)" }}>
              {(["none","left","right"] as IconPos[]).map(o => (
                <Chip key={o} label={o} active={statesIcon === o} onClick={() => setStatesIcon(o)} />
              ))}
            </div>
          </div>
        </div>
        <div style={{ background: darkBg ? "#111" : "#fff", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
          {/* Header row */}
          <div style={{ display: "grid", gridTemplateColumns: "100px repeat(4, 1fr)", padding: "10px 24px", borderBottom: `1px solid ${darkBg ? "#2a2a2a" : "#e5e7eb"}` }}>
            <span />
            {(["Default","Hover","Clicked","Disabled"]).map(sk => (
              <span key={sk} style={{ fontSize: 11, color: darkBg ? "#ffffff" : "#111", textAlign: "center" }}>{sk}</span>
            ))}
          </div>
          {variants.map((vk, i) => (
            <div key={vk} style={{ display: "grid", gridTemplateColumns: "100px repeat(4, 1fr)", alignItems: "center", padding: "14px 24px", borderBottom: i < variants.length - 1 ? `1px solid ${darkBg ? "#2a2a2a" : "#e5e7eb"}` : "none" }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: darkBg ? "var(--text-secondary)" : "#555" }}>{DEFS[vk].label}</span>
              {(["default","hover","clicked","disabled"] as StateKey[]).map(sk => (
                <div key={sk} style={{ display: "flex", justifyContent: "center" }}>
                  <RawBtn variantKey={vk} size={statesSize} iconPos={statesIcon} stateOverride={sk} darkMode={darkBg} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── Props table ── */}
      <div style={{ marginBottom: 40 }}>
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Props</p>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
          {/* Header */}
          <div style={{ display: "grid", gridTemplateColumns: "120px 200px 100px 1fr", gap: "0 16px", padding: "10px 20px", borderBottom: "1px solid var(--border)", background: "var(--bg-elevated)" }}>
            {["Prop", "Type", "Default", "Description"].map(h => (
              <span key={h} style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>{h}</span>
            ))}
          </div>
          {PROPS_TABLE.map((row, i) => (
            <div key={row.prop} style={{
              display: "grid", gridTemplateColumns: "120px 200px 100px 1fr",
              gap: "0 16px", padding: "12px 20px", alignItems: "start",
              borderBottom: i < PROPS_TABLE.length - 1 ? "1px solid var(--border)" : "none",
            }}>
              <span className="mono" style={{ fontSize: 12, color: "#c4b5fd" }}>{row.prop}</span>
              <span className="mono" style={{ fontSize: 11, color: "#7dd3fc", lineHeight: 1.6 }}>{row.type}</span>
              <span className="mono" style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{row.default}</span>
              <span style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>{row.desc}</span>
            </div>
          ))}
        </div>
      </div>


    </div>
  );
}
