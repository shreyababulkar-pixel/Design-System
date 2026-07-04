"use client";

import { useState } from "react";
import { useDevMode } from "@/context/DevModeContext";
import { useTheme } from "@/context/ThemeContext";
import { showCopyToast } from "@/components/CopyToast";
import type { ControlDef, DevToken } from "@/components/DevTooltip";

function isHexColor(v: string) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v.trim());
}

// ─── A11y / contrast utilities ────────────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] | null {
  const h = hex.replace("#", "");
  if (h.length === 3) {
    return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
    ];
  }
  if (h.length === 6) {
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  return null;
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1: string, hex2: string): number | null {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  if (!rgb1 || !rgb2) return null;
  const l1 = relativeLuminance(rgb1);
  const l2 = relativeLuminance(rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

function ContrastBadge({ fg, bg }: { fg: string; bg: string }) {
  const ratio = contrastRatio(fg, bg);
  if (!ratio) return null;
  const aa  = ratio >= 4.5;
  const aaa = ratio >= 7;
  const level = aaa ? "AAA" : aa ? "AA" : "Fail";
  const color = aaa ? "#34d399" : aa ? "#fbbf24" : "#ef4444";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
      <span style={{ fontSize: 10, color: "#555" }}>{ratio}:1</span>
      <span style={{
        fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 3,
        background: `${color}22`, color, border: `1px solid ${color}44`,
        fontFamily: "monospace", letterSpacing: "0.05em",
      }}>{level}</span>
      <span style={{ fontSize: 10, color: "#444" }}>
        {aaa ? "AAA · AA" : aa ? "AA" : "< AA"} · WCAG 2.1
      </span>
    </div>
  );
}

function IconCopy({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5"/>
    </svg>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: open ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.15s" }}>
      <path d="M2 3.5l3 3 3-3"/>
    </svg>
  );
}

function Diamond() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="#555" style={{ flexShrink: 0 }}>
      <rect x="4" y="0.5" width="5" height="5" rx="0.8" transform="rotate(45 4 4)"/>
    </svg>
  );
}

// ─── Collapsible section ──────────────────────────────────────────────────────
function PanelSection({ title, children, defaultOpen = true, onCopy }: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  onCopy?: () => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ margin: "0 12px 12px", borderRadius: 8, border: "1px solid #252525", overflow: "hidden" }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: "100%", display: "flex", alignItems: "center", gap: 6,
        padding: "8px 12px", background: "#1c1c1c", border: "none", cursor: "pointer",
      }}>
        <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: "#888", flex: 1, textAlign: "left" }}>{title}</span>
        {onCopy && (
          <span onClick={(e) => { e.stopPropagation(); onCopy(); }} style={{ color: "#555", padding: 2 }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#aaa"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#555"}>
            <IconCopy />
          </span>
        )}
        <span style={{ color: "#555" }}><Chevron open={open} /></span>
      </button>
      {open && <div style={{ padding: "10px 12px 12px", background: "#161616", borderTop: "1px solid #252525" }}>{children}</div>}
    </div>
  );
}

// ─── CSS code block ───────────────────────────────────────────────────────────
function CssBlock({ lines, onCopy: _ }: { lines: { prop: string; val: string }[]; onCopy: () => void }) {
  if (lines.length === 0) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {lines.map((line, i) => (
        <div key={i} style={{ display: "flex", gap: 0, lineHeight: 2, fontFamily: "monospace", fontSize: 12 }}>
          <span style={{ color: "#7dd3fc" }}>{line.prop}</span>
          <span style={{ color: "#555" }}>: </span>
          <span style={{ color: "#c084fc" }}>{line.val}</span>
          <span style={{ color: "#555" }}>;</span>
        </div>
      ))}
    </div>
  );
}

// ─── Color swatch ─────────────────────────────────────────────────────────────
function ColorSwatch({ label, color }: { label: string; color: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(color);
    showCopyToast(color);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <button onClick={copy} style={{
      display: "flex", alignItems: "center", gap: 10, minWidth: 0,
      background: "none", border: "none", padding: "4px 0",
      cursor: "pointer", textAlign: "left", width: "100%",
    }}>
      <span style={{
        width: 16, height: 16, borderRadius: 3, flexShrink: 0,
        background: color, border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 1px 3px rgba(0,0,0,0.4)",
      }} />
      <span style={{ fontSize: 12, color: "#888", flex: 1 }}>{label}</span>
      <span className="mono" style={{ fontSize: 12, color: copied ? "#a78bfa" : "#bbb" }}>
        {copied ? "copied" : color}
      </span>
    </button>
  );
}

// ─── Copy row (All tokens table) ─────────────────────────────────────────────
function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    showCopyToast(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div onClick={copy} style={{ display: "flex", gap: 12, padding: "6px 0", borderBottom: "1px solid #181818", alignItems: "flex-start", cursor: "pointer" }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#1a1a1a"}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
    >
      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.07em", color: "#666", minWidth: 44, paddingTop: 1, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 11, color: copied ? "#a78bfa" : "#aaa", fontFamily: "monospace", lineHeight: 1.5, wordBreak: "break-all" }}>
        {copied ? "copied!" : value}
      </span>
    </div>
  );
}

// ─── Prop row ──────────────────────────────────────────────────────────────────
function PropRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    showCopyToast(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div onClick={copy} style={{
      display: "flex", alignItems: "baseline", justifyContent: "space-between",
      padding: "5px 0", borderBottom: "1px solid #181818", cursor: "pointer",
    }}>
      <span style={{ fontSize: 11, color: "#999" }}>{label}</span>
      <span className="mono" style={{ fontSize: 11, color: copied ? "#a78bfa" : "#e0e0e0" }}>{copied ? "copied" : value}</span>
    </div>
  );
}

// ─── State accordion ──────────────────────────────────────────────────────────
const STATE_DOTS: Record<string, string> = {
  Default: "#444", Hover: "#a78bfa", Focused: "#38bdf8", Clicked: "#7c3aed", Disabled: "#333",
};

function StateRow({ state }: { state: { label: string; props: { key: string; value: string }[] } }) {
  const [open, setOpen] = useState(state.label === "Default");
  const dot = STATE_DOTS[state.label] ?? "#444";
  const lines = state.props.map(p => ({ prop: p.key, val: p.value }));
  const cssText = lines.map(l => `${l.prop}: ${l.val};`).join("\n");

  const copy = () => { navigator.clipboard.writeText(cssText); showCopyToast(cssText); };

  return (
    <div style={{ borderRadius: 6, overflow: "hidden", border: "1px solid #1e1e1e", marginBottom: 4 }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: "100%", display: "flex", alignItems: "center", gap: 8,
        padding: "7px 10px", background: open ? "#1a1a1a" : "transparent",
        border: "none", cursor: "pointer",
      }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: dot, flexShrink: 0 }} />
        <span style={{ fontSize: 11, color: "#aaa", flex: 1, textAlign: "left" }}>{state.label}</span>
        <span style={{ color: "#666" }}><Chevron open={open} /></span>
      </button>
      {open && (
        <div style={{ background: "#111", padding: "8px 10px 10px", borderTop: "1px solid #1e1e1e" }}>
          <CssBlock lines={lines} onCopy={copy} />
        </div>
      )}
    </div>
  );
}

// ─── View toggle ──────────────────────────────────────────────────────────────
type PanelView = "list" | "code";
function ViewToggle({ view, onChange }: { view: PanelView; onChange: (v: PanelView) => void }) {
  return (
    <div style={{ display: "flex", gap: 1, background: "#1a1a1a", borderRadius: 6, padding: 2 }}>
      {(["list", "code"] as PanelView[]).map(v => (
        <button key={v} onClick={() => onChange(v)} style={{
          height: 22, padding: "0 9px", borderRadius: 4, border: "none", cursor: "pointer",
          background: view === v ? "#2a2a2a" : "transparent",
          color: "#ffffff",
          fontSize: 11, fontWeight: 500, fontFamily: '"Satoshi", sans-serif',
          textTransform: "capitalize", transition: "all 0.1s",
        }}>{v}</button>
      ))}
    </div>
  );
}

// ─── Code language dropdown ────────────────────────────────────────────────────
type CodeLang = "css" | "jsx" | "html" | "rn";
function LangDropdown({ lang, onChange }: { lang: CodeLang; onChange: (v: CodeLang) => void }) {
  return (
    <select value={lang} onChange={e => onChange(e.target.value as CodeLang)} style={{
      background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 5, color: "#888",
      fontSize: 10, fontWeight: 600, padding: "3px 6px", cursor: "pointer",
      fontFamily: '"Satoshi", sans-serif', letterSpacing: "0.04em", outline: "none",
    }}>
      <option value="css">CSS</option>
      <option value="jsx">JSX</option>
      <option value="html">HTML</option>
      <option value="rn">React Native</option>
    </select>
  );
}

// ─── Controls panel ──────────────────────────────────────────────────────────
function ControlsPanel({ controls }: { controls: ControlDef[] }) {
  const { controlValues, setControlValue } = useDevMode();

  return (
    <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 16 }}>
      {controls.map(ctrl => {
        const currentVal = controlValues[ctrl.key] !== undefined ? controlValues[ctrl.key] : ctrl.defaultValue;
        if (ctrl.type === "toggle") {
          const on = !!currentVal;
          return (
            <div key={ctrl.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, color: "#ccc" }}>{ctrl.label}</span>
              <button
                onClick={() => setControlValue(ctrl.key, !on)}
                style={{
                  width: 36, height: 20, borderRadius: 10, border: "none", cursor: "pointer",
                  background: on ? "#6366f1" : "#333",
                  position: "relative", transition: "background 0.2s",
                  flexShrink: 0,
                }}
              >
                <span style={{
                  position: "absolute", top: 2, left: on ? 18 : 2,
                  width: 16, height: 16, borderRadius: "50%", background: "#fff",
                  transition: "left 0.2s", display: "block",
                }} />
              </button>
            </div>
          );
        }
        if (ctrl.type === "text") {
          return (
            <div key={ctrl.key} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ fontSize: 12, color: "#ccc" }}>{ctrl.label}</span>
              <input
                value={String(currentVal ?? "")}
                onChange={e => setControlValue(ctrl.key, e.target.value)}
                style={{
                  background: "#111", border: "1px solid #2a2a2a", borderRadius: 6,
                  padding: "6px 10px", fontSize: 12, color: "#ccc",
                  fontFamily: '"Satoshi", sans-serif', outline: "none",
                }}
              />
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

// ─── Layout prop row ───────────────────────────────────────────────────────────
function LayoutRow({ label, value, noBorder }: { label: string; value: string; highlight?: boolean; noBorder?: boolean }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "6px 0",
      borderBottom: noBorder ? "none" : "1px solid #1a1a1a",
    }}>
      <span style={{ fontSize: 12, color: "#777" }}>{label}</span>
      <span style={{ fontSize: 12, color: "#ddd", fontFamily: "monospace" }}>{value}</span>
    </div>
  );
}

// ─── Color token view ─────────────────────────────────────────────────────────
function ColorTokenInspect({ token }: { token: { cssVar: string; value: string; extra?: { label: string; value: string }[] } }) {
  const hex = token.value;
  const extra = token.extra ?? [];
  const get = (label: string) => extra.find(e => e.label === label)?.value ?? null;
  const cssColor = get("css");
  const cssBg    = get("bg");
  const tw       = get("tw");
  const twBg     = get("tw-bg");

  const copyLines = (lines: string[]) => { const t = lines.join("\n"); navigator.clipboard.writeText(t); showCopyToast(t); };

  return (
    <div>
      {/* Large color preview */}
      <div style={{ height: 80, background: hex, margin: "0 0 0 0", flexShrink: 0 }} />

      {/* Token name + swatch */}
      <div style={{ padding: "12px 14px", borderBottom: "1px solid #1e1e1e" }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#ccc", marginBottom: 6, fontFamily: "monospace" }}>{token.cssVar}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 16, height: 16, borderRadius: 3, background: hex, border: "1px solid rgba(255,255,255,0.1)", flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: "#888", fontFamily: "monospace" }}>{hex}</span>
        </div>
      </div>

      {/* CSS section */}
      {(cssColor || cssBg) && (
        <PanelSection title="CSS" onCopy={() => copyLines([cssColor, cssBg].filter(Boolean) as string[])}>
          <CssBlock
            lines={[cssColor && { prop: "color", val: `var(${token.cssVar})` }, cssBg && { prop: "background", val: `var(${token.cssVar})` }].filter(Boolean) as { prop: string; val: string }[]}
            onCopy={() => {}}
          />
        </PanelSection>
      )}

      {/* Tailwind section */}
      {(tw || twBg) && (
        <PanelSection title="Tailwind" onCopy={() => copyLines([tw, twBg].filter(Boolean) as string[])}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[tw, twBg].filter(Boolean).map((cls) => (
              <button key={cls} onClick={() => { navigator.clipboard.writeText(cls!); showCopyToast(cls!); }}
                style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 6, padding: "7px 10px", cursor: "pointer", textAlign: "left" }}>
                <span style={{ fontSize: 11, color: "#c084fc", fontFamily: "monospace" }}>{cls}</span>
              </button>
            ))}
          </div>
        </PanelSection>
      )}

      {/* All tokens */}
      <PanelSection title="All tokens" defaultOpen={false}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {[{ label: "VAR", value: token.cssVar }, { label: "VALUE", value: hex }, ...extra].map(row => (
            <CopyRow key={row.label} label={row.label.toUpperCase()} value={row.value} />
          ))}
        </div>
      </PanelSection>
    </div>
  );
}

// ─── Foundation token view (radius, type, spacing — no List/Code toggle) ──────
function FoundationTokenInspect({ token }: { token: { cssVar: string; value: string; extra?: { label: string; value: string }[] } }) {
  const cssLines = (token.extra ?? []).filter(r => r.label !== "__previewBg").map(r => ({ prop: r.label, val: r.value }));
  const fullCss = cssLines.map(l => `${l.prop}: ${l.val};`).join("\n");
  const copy = () => { navigator.clipboard.writeText(fullCss); showCopyToast(fullCss); };

  return (
    <div>
      <div style={{ padding: "12px 14px", borderBottom: "1px solid #1e1e1e" }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#ccc", fontFamily: "monospace", marginBottom: 4 }}>{token.cssVar}</p>
        <p style={{ fontSize: 12, color: "#555", fontFamily: "monospace" }}>{token.value}</p>
      </div>
      {cssLines.length > 0 && (
        <PanelSection title="Properties" onCopy={copy}>
          <CssBlock lines={cssLines} onCopy={copy} />
        </PanelSection>
      )}
    </div>
  );
}

// ─── Input layer inspect (container / label) ─────────────────────────────────
function InputLayerInspect({ token }: { token: DevToken }) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const reservedLabels = ["__previewBg", "type-name"];
  const cssLines = (token.extra ?? []).filter(r => !reservedLabels.includes(r.label)).map(r => ({ prop: r.label, val: r.value }));
  const previewBg = (token.extra ?? []).find(r => r.label === "__previewBg")?.value ?? (isLight ? "#fff" : "#111");
  const typeName = (token.extra ?? []).find(r => r.label === "type-name")?.value ?? null;
  const fullCss = cssLines.map(l => `${l.prop}: ${l.val};`).join("\n");
  const copy = () => { navigator.clipboard.writeText(fullCss); showCopyToast(fullCss); };

  const isLabel = token.cssVar === "--input-label";
  const layer = isLabel ? "Label" : "Frame";
  const stateName = token.value.includes(" · ") ? token.value.split(" · ")[1] : "Default";

  const get = (prop: string) => cssLines.find(l => l.prop === prop)?.val ?? null;
  const colorVal = get("color");
  const fontSizeVal = get("font-size");
  const fontWeightVal = get("font-weight");
  const lineHeightVal = get("line-height");

  const typographyPropKeys = ["color", "font-size", "font-weight", "font-family", "line-height", "letter-spacing", "text-transform", "font-feature-settings"];
  const layoutPropKeys = ["display", "flex-direction", "gap", "padding", "width", "height", "align-self", "align-items", "justify-content"];

  const typoLines = cssLines.filter(l => typographyPropKeys.includes(l.prop));
  const layoutLines = cssLines.filter(l => layoutPropKeys.includes(l.prop));
  const otherLines = cssLines.filter(l => !typographyPropKeys.includes(l.prop) && !layoutPropKeys.includes(l.prop));

  return (
    <div>
      {/* Header */}
      <div style={{ padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #1e1e1e" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>{layer}</span>
          <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 7px", borderRadius: 20, background: "#1e1e1e", color: "#ccc", border: "1px solid #333" }}>{stateName}</span>
        </div>
        {/* Copy all CSS */}
        <button onClick={copy} title="Copy all CSS" style={{ background: "none", border: "none", cursor: "pointer", color: "#555", padding: 4, display: "flex", alignItems: "center" }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#aaa"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#555"}>
          <IconCopy size={12} />
        </button>
      </div>

      {/* Live preview — shows actual rendered label or frame in context */}
      <div style={{ padding: "14px", borderBottom: "1px solid #1e1e1e" }}>
        <p style={{ fontSize: 10, color: "#555", marginBottom: 8, letterSpacing: "0.05em", textTransform: "uppercase" }}>Preview</p>
        <div style={{ background: previewBg, border: "1px solid #1e1e1e", borderRadius: 8, padding: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {isLabel ? (
            <span style={{ fontSize: parseInt(fontSizeVal ?? "12"), fontWeight: Number(fontWeightVal ?? 500), color: colorVal ?? "#aaa", fontFamily: '"Satoshi", sans-serif', lineHeight: lineHeightVal ?? 1.4 }}>
              Label text
            </span>
          ) : (
            <div style={{ display: "inline-flex", flexDirection: "column", gap: 6, width: "100%" }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: previewBg === "#111" ? "#aaa" : "#374151", fontFamily: '"Satoshi", sans-serif' }}>Label</span>
              <div style={{ display: "flex", alignItems: "center", padding: "16px", borderRadius: 12, background: previewBg === "#111" ? "#111" : "#fff", border: previewBg === "#111" ? "1px solid #2a2a2a" : "1px solid #e2e8f0" }}>
                <span style={{ fontSize: 14, fontFamily: '"Satoshi", sans-serif', color: previewBg === "#111" ? "#555" : "#9ca3af" }}>Placeholder text</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Component metadata */}
      <div style={{ margin: "8px 12px", borderRadius: 8, border: "1px solid #1e1e1e", overflow: "hidden" }}>
        <div style={{ padding: "10px 12px", background: "#111", display: "flex", flexDirection: "column", gap: 1 }}>
          <LayoutRow label="Component" value="Input" />
          <LayoutRow label="Layer" value={layer} />
          {!typeName && <LayoutRow label="State" value={stateName} noBorder />}
          {typeName && <LayoutRow label="State" value={stateName} />}
          {typeName && <LayoutRow label="Text style" value={typeName} noBorder />}
        </div>
      </div>

      {/* Layout CSS */}
      {layoutLines.length > 0 && (
        <PanelSection title="Layout" onCopy={() => { const t = layoutLines.map(l => `${l.prop}: ${l.val};`).join("\n"); navigator.clipboard.writeText(t); showCopyToast(t); }}>
          <CssBlock lines={layoutLines} onCopy={() => {}} />
        </PanelSection>
      )}

      {/* Typography — color with swatch + all type props */}
      {typoLines.length > 0 && (
        <PanelSection title="Typography" onCopy={() => { const t = typoLines.map(l => `${l.prop}: ${l.val};`).join("\n"); navigator.clipboard.writeText(t); showCopyToast(t); }}>
          {colorVal && (
            <div style={{ marginBottom: 10 }}>
              <ColorSwatch label="color" color={colorVal} />
            </div>
          )}
          <CssBlock lines={typoLines.filter(l => l.prop !== "color")} onCopy={() => {}} />
        </PanelSection>
      )}

      {otherLines.length > 0 && (
        <PanelSection title="Style" onCopy={copy}>
          <CssBlock lines={otherLines} onCopy={copy} />
        </PanelSection>
      )}
    </div>
  );
}

// ─── Icon layer inspect ───────────────────────────────────────────────────────
function IconLayerInspect({ token }: { token: DevToken }) {
  const extra = token.extra ?? [];
  const svgMarkup = extra.find(e => e.label === "__svg")?.value ?? null;
  const iconName  = extra.find(e => e.label === "__iconName")?.value ?? "icon";
  const cssLines  = extra.filter(e => !e.label.startsWith("__")).map(e => ({ prop: e.label, val: e.value }));
  const colorVal  = extra.find(e => e.label === "color")?.value ?? null;
  const fullCss   = cssLines.map(l => `${l.prop}: ${l.val};`).join("\n");
  const copy      = () => { navigator.clipboard.writeText(fullCss); showCopyToast(fullCss); };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${iconName}.svg`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Header */}
      <div style={{ padding: "12px 14px", borderBottom: "1px solid #1e1e1e", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#ddd", marginBottom: 2 }}>{token.value}</p>
          <p style={{ fontSize: 11, color: "#555", fontFamily: "monospace" }}>{token.cssVar}</p>
        </div>
        <button onClick={copy} style={{ background: "none", border: "none", cursor: "pointer", color: "#444", padding: 4 }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#aaa"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#444"}>
          <IconCopy size={12} />
        </button>
      </div>

      {/* SVG preview */}
      {svgMarkup && (
        <div style={{ margin: "16px 12px 0", borderRadius: 8, border: "1px solid #1e1e1e", overflow: "hidden" }}>
          <div style={{ padding: "8px 12px", background: "#1a1a1a", borderBottom: "1px solid #1e1e1e", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: "#777" }}>Preview</span>
            <button onClick={downloadSvg} style={{
              display: "flex", alignItems: "center", gap: 5,
              background: "#2a2a2a", border: "1px solid #333", borderRadius: 5,
              padding: "3px 8px", cursor: "pointer", color: "#aaa", fontSize: 10, fontWeight: 600,
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#333"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "#2a2a2a"}>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 2v8M5 7l3 3 3-3M3 13h10" />
              </svg>
              Download SVG
            </button>
          </div>
          <div style={{ padding: "24px", background: "#111", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ color: colorVal ?? "#ccc" }}
              dangerouslySetInnerHTML={{ __html: svgMarkup.replace(/width="\d+"/, 'width="48"').replace(/height="\d+"/, 'height="48"') }} />
          </div>
        </div>
      )}

      {/* Properties */}
      <div style={{ marginTop: 12 }}>
        <PanelSection title="Properties" onCopy={copy}>
          <CssBlock lines={cssLines} onCopy={copy} />
        </PanelSection>
      </div>
    </div>
  );
}

// ─── Main token view ──────────────────────────────────────────────────────────
function TokenInspect({ token }: { token: DevToken }) {
  if (token.cssVar.startsWith("--color-")) return <ColorTokenInspect token={token} />;
  if (token.states && token.states.length > 0) return <ComponentTokenInspect token={token} />;
  if (token.cssVar === "--input-container" || token.cssVar === "--input-label") return <InputLayerInspect token={token} />;
  if (token.cssVar === "--input-icon-left" || token.cssVar === "--input-icon-right") return <IconLayerInspect token={token} />;
  return <FoundationTokenInspect token={token} />;
}

function ComponentTokenInspect({ token }: { token: DevToken }) {
  const [view, setView] = useState<PanelView>("list");
  const [lang, setLang] = useState<CodeLang>("css");
  const { theme } = useTheme();
  const isLight = theme === "light";
  const stateName = token.value.includes(" · ") ? token.value.split(" · ")[1] : "Default";

  const cssLines: { prop: string; val: string }[] = (token.extra ?? []).filter(r => r.label !== "__previewBg").map(r => ({ prop: r.label, val: r.value }));
  const previewBg = (token.extra ?? []).find(r => r.label === "__previewBg")?.value ?? (isLight ? "#fff" : "#111");
  const fullCss = cssLines.map(l => `${l.prop}: ${l.val};`).join("\n");
  const copy = () => { navigator.clipboard.writeText(fullCss); showCopyToast(fullCss); };

  const get = (prop: string) => cssLines.find(l => l.prop === prop)?.val ?? null;
  const bgColor      = get("background");
  const textColor    = get("color");
  const borderVal    = get("border");
  const radius       = get("border-radius");
  const height       = get("height");
  const padding      = get("padding");
  const gap          = get("gap");
  const fontSize     = get("font-size");

  // Border color extraction
  const borderColor = borderVal ? borderVal.split(" ").find(p => p.startsWith("#") || p.startsWith("rgba")) ?? null : null;

  // Layout props for list view
  const layoutProps = [
    { label: "Flow",    value: "Horizontal" },
    height  && { label: "Height",  value: height },
    padding && { label: "Padding", value: padding },
    gap     && { label: "Gap",     value: gap },
    radius  && { label: "Radius",  value: radius },
    fontSize && { label: "Font size", value: fontSize },
  ].filter(Boolean) as { label: string; value: string; highlight?: boolean }[];

  // Style props for code view
  const styleLines = cssLines.filter(l =>
    ["border-radius", "border", "background", "color", "box-shadow", "opacity", "outline", "cursor"].includes(l.prop)
  );
  const layoutLines = cssLines.filter(l =>
    ["display", "height", "padding", "align-items", "gap", "font-size"].includes(l.prop)
  );

  const variantLabel = token.value.includes(" · ")
    ? token.value.split(" · ")[0]
    : token.cssVar;

  const componentName = token.cssVar.startsWith("--input-") ? "Input" : "Button";

  return (
    <div>
      {/* Header row */}
      {/* Header */}
      <div style={{ padding: "14px 16px 12px", borderBottom: "1px solid #1a1a1a" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#ddd" }}>{variantLabel}</span>
            <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 4, background: "#3a3a3a", color: "#ffffff", textTransform: "capitalize" }}>{stateName}</span>
          </div>
          <ViewToggle view={view} onChange={setView} />
        </div>

        {/* Compact preview */}
        <div style={{ background: previewBg, borderRadius: 8, padding: "14px 12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {token.cssVar.startsWith("--input-") ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 5, width: "100%" }}>
              <span style={{ fontSize: 11, fontWeight: 500, color: previewBg === "#111" ? "#666" : "#6b7280", fontFamily: '"Satoshi", sans-serif' }}>Label</span>
              <div style={{ display: "flex", alignItems: "center", padding: padding ?? "16px", borderRadius: radius ? parseInt(radius) : 12, boxSizing: "border-box", background: bgColor ?? "#111", border: borderVal ?? "1px solid #2a2a2a", fontFamily: '"Satoshi", sans-serif', color: textColor ?? "#ccc" }}>
                <span style={{ opacity: 0.4, fontSize: fontSize ? parseInt(fontSize) : 14, lineHeight: 1, whiteSpace: "nowrap" }}>Search components…</span>
              </div>
            </div>
          ) : (
            <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "0 16px", height: 36, borderRadius: radius ? parseInt(radius) : 9999, fontSize: 13, fontWeight: 500, fontFamily: '"Satoshi", sans-serif', background: bgColor ?? "#6366f1", color: textColor ?? "#fff", border: borderVal ?? "none" }}>{variantLabel}</div>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div style={{ margin: "16px 12px 12px", borderRadius: 8, border: "1px solid #1e1e1e", overflow: "hidden" }}>
        <div style={{ padding: "10px 12px", background: "#111" }}>
          <LayoutRow label="Component" value={componentName} />
          <LayoutRow label="Variant" value={variantLabel} />
          <LayoutRow label="State" value={stateName} />
          <LayoutRow label="Token" value={`var(${token.cssVar})`} noBorder />
        </div>
      </div>

      {view === "list" && (
        <>
          <PanelSection title="Layout">
            {/* Box model diagram */}
            {padding && (() => {
              const parts = padding.replace(/px/g, "").trim().split(/\s+/).map(Number);
              const pt = parts[0], pr = parts[1] ?? parts[0], pb = parts[2] ?? parts[0], pl = parts[3] ?? parts[1] ?? parts[0];
              const dim = "#4f4fb8";
              return (
                <div style={{ position: "relative", margin: "0 0 12px", border: `1px dashed #2a2a35`, borderRadius: 4, padding: "6px" }}>
                  {/* top */}
                  <div style={{ textAlign: "center", fontSize: 10, color: dim, fontFamily: "monospace", lineHeight: 1, paddingBottom: 4 }}>{pt}</div>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    {/* left */}
                    <div style={{ fontSize: 10, color: dim, fontFamily: "monospace", paddingRight: 6, minWidth: 18, textAlign: "center" }}>{pl}</div>
                    {/* content */}
                    <div style={{ flex: 1, background: "#23233a", borderRadius: 3, padding: "8px 0", textAlign: "center", fontSize: 10, color: "#ffffff", fontFamily: "monospace" }}>content</div>
                    {/* right */}
                    <div style={{ fontSize: 10, color: dim, fontFamily: "monospace", paddingLeft: 6, minWidth: 18, textAlign: "center" }}>{pr}</div>
                  </div>
                  {/* bottom */}
                  <div style={{ textAlign: "center", fontSize: 10, color: dim, fontFamily: "monospace", lineHeight: 1, paddingTop: 4 }}>{pb}</div>
                </div>
              );
            })()}
            {layoutProps.map((p, i) => <LayoutRow key={p.label} label={p.label} value={p.value} noBorder={i === layoutProps.length - 1} />)}
          </PanelSection>
          {(bgColor || textColor || borderColor) && (
            <PanelSection title="Colors">
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {bgColor && <ColorSwatch label="Background" color={bgColor} />}
                {textColor && <ColorSwatch label="Text" color={textColor} />}
                {borderColor && <ColorSwatch label="Border" color={borderColor} />}
              </div>
            </PanelSection>
          )}
        </>
      )}

      {view === "code" && (() => {
        const stateAttr = stateName.toLowerCase();
        // Build snippet text + display lines for each language
        let snippetText = "";
        let displayLines: { text: string; type: "tag" | "prop" | "val" | "comment" | "plain" }[] = [];

        if (lang === "jsx") {
          const raw = componentName === "Input"
            ? [`<Input`, `  label="Label"`, `  placeholder="Search components…"`, `  state="${stateAttr}"`, `/>`]
            : [`<${variantLabel}`, `  variant="${variantLabel.toLowerCase()}"`, `  state="${stateAttr}"`, `/>`];
          snippetText = raw.join("\n");
          displayLines = raw.map(line => ({
            text: line,
            type: line.startsWith("  ") ? "prop" : "tag" as "tag" | "prop",
          }));
        } else if (lang === "html") {
          const bgStr = bgColor ?? "#fff";
          const borderStr = borderVal ?? "1px solid #e2e8f0";
          snippetText = componentName === "Input"
            ? `<div class="input-wrapper">\n  <label>Label</label>\n  <input placeholder="Search components…" class="${stateAttr}" />\n</div>\n\n/* CSS */\n.input-wrapper input {\n  background: ${bgStr};\n  border: ${borderStr};\n  border-radius: ${radius ?? "12px"};\n  padding: ${padding ?? "16px"};\n  font-size: ${fontSize ?? "14px"};\n}`
            : `<button class="btn ${variantLabel.toLowerCase()}">\n  ${variantLabel}\n</button>`;
          displayLines = snippetText.split("\n").map(line => ({
            text: line,
            type: (line.startsWith("/*") || line.trim() === "}") ? "comment"
              : line.startsWith(".") ? "tag"
              : (line.startsWith("  ") && line.includes(":")) ? "prop"
              : "plain" as "tag" | "prop" | "comment" | "plain",
          }));
        } else if (lang === "rn") {
          snippetText = componentName === "Input"
            ? `import { TextInput, StyleSheet } from 'react-native';\n\n<TextInput\n  placeholder="Search components…"\n  style={styles.input}\n/>\n\nconst styles = StyleSheet.create({\n  input: {\n    backgroundColor: '${bgColor ?? "#fff"}',\n    borderWidth: 1,\n    borderColor: '${borderColor ?? "#e2e8f0"}',\n    borderRadius: ${radius ? parseInt(radius) : 12},\n    padding: ${padding ? parseInt(padding) : 16},\n    fontSize: ${fontSize ? parseInt(fontSize) : 14},\n  },\n});`
            : `<TouchableOpacity style={styles.btn}>\n  <Text>{children}</Text>\n</TouchableOpacity>`;
          displayLines = snippetText.split("\n").map(line => ({
            text: line,
            type: /^\s+\w+:/.test(line) ? "prop"
              : line.startsWith("import") ? "comment"
              : (line.trim().startsWith("<") || line.trim().startsWith("/")) ? "tag"
              : "plain" as "tag" | "prop" | "comment" | "plain",
          }));
        } else {
          // CSS
          const cssAll = [...layoutLines, ...styleLines];
          snippetText = cssAll.map(l => `${l.prop}: ${l.val};`).join("\n");
          displayLines = cssAll.map(l => ({ text: `${l.prop}: ${l.val};`, type: "prop" as "prop" }));
        }

        const colorMap: Record<string, string> = {
          tag: "#c084fc", prop: "#7dd3fc", val: "#a3e635", comment: "#555", plain: "#ddd",
        };

        return (
          <div style={{ margin: "0 12px 12px", borderRadius: 8, border: "1px solid #1e1e1e", overflow: "hidden" }}>
            {/* Language selector header */}
            <div style={{ padding: "8px 12px", background: "#161616", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #1e1e1e" }}>
              <LangDropdown lang={lang} onChange={setLang} />
              <button onClick={() => { navigator.clipboard.writeText(snippetText); showCopyToast(snippetText); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#444", padding: 2, display: "flex" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#888"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#444"}>
                <IconCopy />
              </button>
            </div>
            {/* Code lines */}
            <div style={{ padding: "10px 12px 12px", background: "#111" }}>
              {displayLines.map((line, i) => {
                if (lang === "jsx" && line.type === "prop") {
                  const m = line.text.match(/^(\s+)(\w[\w-]*)(.*)$/);
                  return (
                    <div key={i} style={{ lineHeight: 1.9, fontFamily: "monospace", fontSize: 12 }}>
                      <span style={{ color: "#7dd3fc" }}>{m ? m[1] + m[2] : line.text}</span>
                      <span style={{ color: "#a3e635" }}>{m ? m[3] : ""}</span>
                    </div>
                  );
                }
                if (lang === "rn" && line.type === "prop") {
                  const m = line.text.match(/^(\s+)(\w+)(:.+)$/);
                  return (
                    <div key={i} style={{ lineHeight: 1.9, fontFamily: "monospace", fontSize: 12 }}>
                      <span style={{ color: "#7dd3fc" }}>{m ? m[1] + m[2] : line.text}</span>
                      <span style={{ color: "#555" }}>:</span>
                      <span style={{ color: "#c084fc" }}>{m ? m[3].slice(1) : ""}</span>
                    </div>
                  );
                }
                if (lang === "css" && line.type === "prop") {
                  const [propPart, ...valParts] = line.text.split(":");
                  return (
                    <div key={i} style={{ lineHeight: 1.9, fontFamily: "monospace", fontSize: 12 }}>
                      <span style={{ color: "#7dd3fc" }}>{propPart}</span>
                      <span style={{ color: "#555" }}>:</span>
                      <span style={{ color: "#c084fc" }}>{valParts.join(":")}</span>
                    </div>
                  );
                }
                return (
                  <div key={i} style={{ lineHeight: 1.9, fontFamily: "monospace", fontSize: 12 }}>
                    <span style={{ color: colorMap[line.type] }}>{line.text || "​"}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

    </div>
  );
}

// ─── Panel shell ──────────────────────────────────────────────────────────────
export default function DevPanel() {
  const { enabled, activeToken, toggle, pin, setActiveToken } = useDevMode();
  const closePanel = () => { pin(null); setActiveToken(null); toggle(); };

  return (
    <aside style={{
      width: enabled ? 300 : 0, minWidth: enabled ? 300 : 0,
      height: "100vh", overflow: "hidden",
      background: "#111", borderLeft: enabled ? "1px solid #1e1e1e" : "none",
      display: "flex", flexDirection: "column", flexShrink: 0,
      transition: "width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)",
      fontFamily: '"Satoshi", -apple-system, sans-serif',
    }}>
      <div style={{ width: 300, height: "100%", display: "flex", flexDirection: "column" }}>

        {/* Header */}
        <div style={{ height: 40, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", borderBottom: "1px solid #1a1a1a", flexShrink: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "#666" }}>Inspect</span>
          <button onClick={closePanel} style={{ background: "none", border: "none", cursor: "pointer", color: "#444", padding: 4, display: "flex", lineHeight: 1 }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#888"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#444"}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M1 1l8 8M9 1L1 9"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {!activeToken ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 6, paddingBottom: 60 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2a2a2a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 15l6 6m-6-6a7 7 0 10-14 0 7 7 0 0014 0z"/>
              </svg>
              <p style={{ fontSize: 11, color: "#333" }}>Click an element to inspect</p>
            </div>
          ) : (
            <TokenInspect token={activeToken} />
          )}
        </div>
      </div>
    </aside>
  );
}
