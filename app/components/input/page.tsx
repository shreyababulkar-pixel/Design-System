"use client";

import { useState } from "react";
import { DevWrapper } from "@/components/DevTooltip";
import { useDevMode } from "@/context/DevModeContext";
import { BgToggle } from "@/components/BgToggle";

// ─── Icons ─────────────────────────────────────────────────────────────────────
function ISearch({ s = 14 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="6.5" cy="6.5" r="4" />
      <path d="M11 11l2.5 2.5" />
    </svg>
  );
}

// ─── Types ─────────────────────────────────────────────────────────────────────
type StateKey = "default" | "focused" | "typing" | "filled" | "disabled" | "error";

// ─── Styles ────────────────────────────────────────────────────────────────────
const STATE_STYLES: Record<StateKey, {
  border: string; background: string; color: string;
  placeholderColor: string; iconColor: string; cursor?: string;
}> = {
  default:  { border: "1px solid #2a2a2a", background: "#111",    color: "#ccc",    placeholderColor: "#666",   iconColor: "#555" },
  focused:  { border: "1px solid #6366f1", background: "#111",    color: "#ccc",    placeholderColor: "#666",   iconColor: "#6366f1" },
  typing:   { border: "1px solid #6366f1", background: "#111",    color: "#ccc",    placeholderColor: "#666",   iconColor: "#6366f1" },
  filled:   { border: "1px solid #2a2a2a", background: "#111",    color: "#ccc",    placeholderColor: "#666",   iconColor: "#555" },
  disabled: { border: "1px solid #1f1f1f", background: "#0d0d0d", color: "#444",    placeholderColor: "#333",   iconColor: "#333",   cursor: "not-allowed" },
  error:    { border: "1px solid #ef4444", background: "#111",    color: "#ccc",    placeholderColor: "#666",   iconColor: "#ef4444" },
};

const STATE_STYLES_LIGHT: typeof STATE_STYLES = {
  default:  { border: "1px solid #e2e8f0", background: "#fff",    color: "#1a1a1a", placeholderColor: "#9ca3af", iconColor: "#9ca3af" },
  focused:  { border: "1px solid #6366f1", background: "#fff",    color: "#1a1a1a", placeholderColor: "#9ca3af", iconColor: "#6366f1" },
  typing:   { border: "1px solid #6366f1", background: "#fff",    color: "#1a1a1a", placeholderColor: "#9ca3af", iconColor: "#6366f1" },
  filled:   { border: "1px solid #e2e8f0", background: "#fff",    color: "#1a1a1a", placeholderColor: "#9ca3af", iconColor: "#9ca3af" },
  disabled: { border: "1px solid #e5e7eb", background: "#f9fafb", color: "#9ca3af", placeholderColor: "#d1d5db", iconColor: "#d1d5db", cursor: "not-allowed" },
  error:    { border: "1px solid #ef4444", background: "#fff",    color: "#1a1a1a", placeholderColor: "#9ca3af", iconColor: "#ef4444" },
};

const STATE_LABELS: Record<StateKey, string> = {
  default: "Default", focused: "Focused", typing: "Typing", filled: "Filled", disabled: "Disabled", error: "Error",
};

// ─── Chip ──────────────────────────────────────────────────────────────────────
function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      height: 26, padding: "0 10px", borderRadius: 6, border: "none",
      background: active ? "var(--bg-elevated)" : "transparent",
      color: active ? "var(--text-primary)" : "var(--text-tertiary)",
      fontSize: 12, fontWeight: active ? 500 : 400,
      cursor: "pointer", fontFamily: '"Satoshi", sans-serif',
      transition: "all 0.1s",
    }}>{label}</button>
  );
}

function ControlGroup({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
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

// ─── Checkbox ──────────────────────────────────────────────────────────────────
function Checkbox({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={() => onChange(!value)}>
      <button
        style={{
          width: 14, height: 14, borderRadius: 3, border: "none", cursor: "pointer",
          background: value ? "#6366f1" : "transparent",
          outline: `2px solid ${value ? "#6366f1" : "#555"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.15s", flexShrink: 0,
        }}
      >
        {value && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1.5 5l2.5 2.5 4.5-4.5" />
          </svg>
        )}
      </button>
      <span style={{ fontSize: 12, color: "var(--text-primary)", userSelect: "none" }}>{label}</span>
    </div>
  );
}

// ─── Raw Input ─────────────────────────────────────────────────────────────────
function IChevron({ s = 14 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

function RawInput({ stateOverride, initialState, iconLeft: iconLeftProp, iconRight: iconRightProp, darkMode = true, noInspect }: {
  stateOverride?: StateKey;
  initialState?: StateKey;
  iconLeft: boolean;
  iconRight: boolean;
  darkMode?: boolean;
  noInspect?: boolean;
}) {
  const { enabled, controlValues } = useDevMode();
  // When inspect mode is on and controls have been set, use them; otherwise use prop
  const iconLeft  = enabled && controlValues["iconLeft"]  !== undefined ? !!controlValues["iconLeft"]  : iconLeftProp;
  const iconRight = enabled && controlValues["iconRight"] !== undefined ? !!controlValues["iconRight"] : iconRightProp;
  const [liveState, setLiveState] = useState<StateKey>(initialState ?? "default");
  const [inputValue, setInputValue] = useState(
    (stateOverride === "filled" || initialState === "filled") ? "Search components..." :
    (stateOverride === "typing" || initialState === "typing") ? "Search components..." : ""
  );

  const activeState = stateOverride ?? liveState;
  const styles = (darkMode ? STATE_STYLES : STATE_STYLES_LIGHT)[activeState];
  const isDisabled = activeState === "disabled";

  const displayValue = (activeState === "typing" || activeState === "filled") ? "Search components..." : (stateOverride ? "" : inputValue);

  const labelColor = activeState === "disabled"
    ? (darkMode ? "#444" : "#9ca3af")
    : (darkMode ? "#aaa" : "#374151");

  const previewBg = { label: "__previewBg", value: darkMode ? "#111" : "#fff" };

  // Layer 1: outer container (gap between label + input)
  // Layer 2: label text
  // Layer 3: input field (with padding)
  return (
    <DevWrapper noInspect={noInspect} token={{
      cssVar: `--input-container`,
      value: `Input · ${STATE_LABELS[activeState]}`,
      extra: [
        previewBg,
        { label: "display",         value: "flex" },
        { label: "flex-direction",  value: "column" },
        { label: "gap",             value: "6px" },
        { label: "width",           value: "100%" },
      ],
      controls: [
        { key: "iconLeft",  label: "Icon left",  type: "toggle", defaultValue: iconLeftProp },
        { key: "iconRight", label: "Icon right", type: "toggle", defaultValue: iconRightProp },
      ],
    }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, width: 360 }}>

        <DevWrapper noInspect={noInspect} token={{
          cssVar: `--input-label`,
          value: `Label · ${STATE_LABELS[activeState]}`,
          extra: [
            previewBg,
            { label: "type-name",      value: "P4 Medium" },
            { label: "font-size",      value: "12px" },
            { label: "font-weight",    value: "500" },
            { label: "line-height",    value: "1.4" },
            { label: "letter-spacing", value: "0px" },
            { label: "font-family",    value: '"Satoshi", sans-serif' },
            { label: "color",          value: labelColor },
          ],
          controls: [
            { key: "iconLeft",  label: "Icon left",  type: "toggle", defaultValue: iconLeftProp },
            { key: "iconRight", label: "Icon right", type: "toggle", defaultValue: iconRightProp },
          ],
        }}>
          <label style={{
            fontSize: 12, fontWeight: 500,
            color: labelColor,
            fontFamily: '"Satoshi", sans-serif',
            transition: "color 0.2s ease",
            display: "block",
          }}>Label</label>
        </DevWrapper>

        <DevWrapper noInspect={noInspect} token={{
          cssVar: `--input-${activeState}`,
          value: `Input · ${STATE_LABELS[activeState]}`,
          extra: [
            previewBg,
            { label: "background",    value: styles.background },
            { label: "color",         value: styles.color },
            { label: "border",        value: styles.border },
            { label: "border-radius",  value: "12px" },
            { label: "padding",        value: "16px" },
            { label: "font-size",      value: "14px" },
            { label: "display",        value: "flex" },
            { label: "flex-direction", value: "row" },
            { label: "gap",            value: "8px" },
          ],
          states: (Object.keys(STATE_STYLES) as StateKey[]).map(sk => ({
            label: STATE_LABELS[sk],
            props: [
              { key: "background",    value: STATE_STYLES[sk].background },
              { key: "color",         value: STATE_STYLES[sk].color },
              { key: "border",        value: STATE_STYLES[sk].border },
              { key: "border-radius", value: "12px" },
            ],
          })),
          controls: [
            { key: "iconLeft",  label: "Icon left",  type: "toggle", defaultValue: iconLeftProp },
            { key: "iconRight", label: "Icon right", type: "toggle", defaultValue: iconRightProp },
          ],
        }}>
          <div
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "16px", boxSizing: "border-box",
              borderRadius: 12,
              border: styles.border,
              background: styles.background,
              cursor: stateOverride ? "pointer" : (styles.cursor ?? "text"),
              width: "100%",
              boxShadow: activeState === "focused" ? "0 0 0 3px rgba(255,69,0,0.18)" : activeState === "error" ? "0 0 0 3px rgba(239,68,68,0.15)" : "none",
              outline: "none",
              transition: "border 0.2s ease, box-shadow 0.25s ease, background 0.2s ease",
            }}
            onClick={() => { if (!stateOverride && !isDisabled) setLiveState("focused"); }}
            onBlur={() => { if (!stateOverride) setLiveState(inputValue ? "filled" : "default"); }}
          >
            {iconLeft && (
              <DevWrapper noInspect={noInspect} token={{
                cssVar: "--input-icon-left",
                value: "Icon · Left",
                extra: [
                  { label: "__svg", value: `<svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="${styles.iconColor}" stroke-width="1.8" stroke-linecap="round"><circle cx="6.5" cy="6.5" r="4"/><path d="M11 11l2.5 2.5"/></svg>` },
                  { label: "__iconName", value: "search" },
                  { label: "color",       value: styles.iconColor },
                  { label: "width",       value: "20px" },
                  { label: "height",      value: "20px" },
                  { label: "flex-shrink", value: "0" },
                ],
              }}>
                <span style={{ color: styles.iconColor, display: "flex", flexShrink: 0, transition: "color 0.2s ease" }}>
                  <ISearch />
                </span>
              </DevWrapper>
            )}
            <DevWrapper noInspect={noInspect} style={{ flex: 1, minWidth: 0, display: "flex" }} token={{
              cssVar: "--input-text",
              value: "Text",
              extra: [
                { label: "font-size",   value: "14px" },
                { label: "font-family", value: '"Inter", sans-serif' },
                { label: "color",       value: styles.color },
                { label: "flex",        value: "1" },
              ],
            }}>
              <input
                disabled={isDisabled || !!stateOverride}
                readOnly={!!stateOverride}
                value={stateOverride ? displayValue : inputValue}
                onChange={(e) => {
                  if (!stateOverride) {
                    setInputValue(e.target.value);
                    setLiveState(e.target.value ? "typing" : "focused");
                  }
                }}
                onFocus={() => { if (!stateOverride) setLiveState(inputValue ? "typing" : "focused"); }}
                onBlur={() => { if (!stateOverride) setLiveState(inputValue ? "filled" : "default"); }}
                placeholder={activeState === "error" ? "Invalid value" : "Search components…"}
                style={{
                  flex: 1, border: "none", background: "transparent", outline: "none",
                  fontSize: 14, fontFamily: '"Inter", sans-serif',
                  color: styles.color,
                  cursor: stateOverride ? "default" : (styles.cursor ?? "text"),
                  minWidth: 0,
                  pointerEvents: stateOverride ? "none" : "auto",
                  transition: "color 0.2s ease",
                  "--ph-color": styles.placeholderColor,
                } as React.CSSProperties}
              />
            </DevWrapper>
            {activeState === "error"
              ? <span style={{ color: "#ef4444", display: "flex", flexShrink: 0, fontSize: 13 }}>!</span>
              : iconRight && (
                <DevWrapper noInspect={noInspect} token={{
                  cssVar: "--input-icon-right",
                  value: "Icon · Right",
                  extra: [
                    { label: "__svg", value: `<svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="${styles.iconColor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>` },
                    { label: "__iconName", value: "chevron-down" },
                    { label: "color",       value: styles.iconColor },
                    { label: "width",       value: "20px" },
                    { label: "height",      value: "20px" },
                    { label: "flex-shrink", value: "0" },
                  ],
                }}>
                  <span style={{ color: styles.iconColor, display: "flex", flexShrink: 0, transition: "color 0.15s" }}>
                    <IChevron />
                  </span>
                </DevWrapper>
              )
            }
          </div>
        </DevWrapper>

      </div>
    </DevWrapper>
  );
}

// ─── Props table ───────────────────────────────────────────────────────────────
const PROPS_TABLE = [
  { prop: "state",    type: '"default" | "focused" | "typing" | "filled" | "disabled" | "error"', default: '"default"', desc: "Visual state of the input" },
  { prop: "iconLeft",  type: "boolean",  default: "false",  desc: "Shows a search icon on the left side" },
  { prop: "iconRight", type: "boolean",  default: "false",  desc: "Shows a chevron icon on the right side" },
  { prop: "placeholder", type: "string", default: '"—"',    desc: "Placeholder text when empty" },
  { prop: "value",    type: "string",    default: '"—"',    desc: "Controlled input value" },
  { prop: "onChange", type: "(v: string) => void", default: "—", desc: "Called on every keystroke" },
  { prop: "disabled", type: "boolean",   default: "false",  desc: "Prevents all interaction" },
];

const states: StateKey[] = ["default", "focused", "typing", "filled", "disabled", "error"];

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function InputPage() {
  const [iconLeft, setIconLeft]   = useState(false);
  const [iconRight, setIconRight] = useState(false);
  const [state, setState] = useState<StateKey | "interactive">("interactive");
  const [darkBg, setDarkBg]       = useState(true);

  return (
    <div style={{ paddingBottom: 120 }}>

      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 8 }}>Components</p>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--text-primary)" }}>Input</h1>
              <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}>Stable</span>
            </div>
          </div>
          <div style={{ paddingTop: 4 }}>
            <BgToggle dark={darkBg} onChange={setDarkBg} />
          </div>
        </div>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.7 }}>
          Text inputs let users enter and edit data. Use the appropriate state to communicate field status clearly.
        </p>
      </div>

      {/* ── Playground ── */}
      <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Playground</p>
      <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden", marginBottom: 40 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 16,
          padding: "0 20px", height: 48, borderBottom: "1px solid var(--border)",
          background: "var(--bg-elevated)",
        }}>
          <Checkbox label="Icon on left"  value={iconLeft}  onChange={setIconLeft} />
          <Checkbox label="Icon on right" value={iconRight} onChange={setIconRight} />
        </div>

        <div style={{
          minHeight: 160, display: "flex", alignItems: "center", justifyContent: "center",
          padding: 40,
          background: darkBg ? "#111" : "#fff",
        }}>
          <RawInput stateOverride={state === "interactive" || state === "typing" ? undefined : (state as StateKey)} iconLeft={iconLeft} iconRight={iconRight} darkMode={darkBg} noInspect />
        </div>
      </div>

      {/* ── States ── */}
      <div style={{ marginBottom: 40 }}>
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>States</p>
        <div style={{ background: darkBg ? "#111" : "#fff", border: "1px solid var(--border)", borderRadius: 10, padding: "24px", display: "flex", gap: 32, alignItems: "flex-start", flexWrap: "wrap" }}>
          {states.map((sk) => (
            <div key={sk} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
              <RawInput stateOverride={sk} iconLeft={iconLeft} iconRight={iconRight} darkMode={darkBg} />
              <span style={{ fontSize: 11, color: darkBg ? "var(--text-tertiary)" : "#999", textTransform: "capitalize" }}>{STATE_LABELS[sk]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Props table ── */}
      <div style={{ marginBottom: 40 }}>
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Props</p>
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "120px 1fr 100px 1fr", gap: "0 16px", padding: "10px 20px", borderBottom: "1px solid var(--border)", background: "var(--bg-elevated)" }}>
            {["Prop", "Type", "Default", "Description"].map(h => (
              <span key={h} style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>{h}</span>
            ))}
          </div>
          {PROPS_TABLE.map((row, i) => (
            <div key={row.prop} style={{
              display: "grid", gridTemplateColumns: "120px 1fr 100px 1fr",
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
