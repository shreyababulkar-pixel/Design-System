"use client";

import { useState } from "react";
import { useDevMode } from "@/context/DevModeContext";
import { showCopyToast } from "@/components/CopyToast";

function isHexColor(v: string) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v.trim());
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
    <div style={{ borderBottom: "1px solid #1e1e1e" }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: "100%", display: "flex", alignItems: "center", gap: 6,
        padding: "10px 14px", background: "none", border: "none", cursor: "pointer",
      }}>
        <span style={{ color: "#666" }}><Chevron open={open} /></span>
        <span style={{ fontSize: 12, fontWeight: 500, color: "#aaa", flex: 1, textAlign: "left" }}>{title}</span>
        {onCopy && (
          <span onClick={(e) => { e.stopPropagation(); onCopy(); }} style={{ color: "#666", padding: 2 }}>
            <IconCopy />
          </span>
        )}
      </button>
      {open && <div style={{ padding: "0 14px 14px" }}>{children}</div>}
    </div>
  );
}

// ─── Box model diagram ────────────────────────────────────────────────────────
function BoxModel({ padding }: { padding: { top: number; right: number; bottom: number; left: number } }) {
  const dim = { color: "#555", fontSize: 10 };
  const padColor = "#a78bfa";

  return (
    <div style={{
      background: "#111", border: "1px solid #1e1e1e", borderRadius: 6,
      padding: 16, display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{ position: "relative", width: 200, height: 120 }}>
        {/* Outer margin box */}
        <div style={{
          position: "absolute", inset: 0, border: "1px dashed #2a2a2a", borderRadius: 4,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {/* Top padding label */}
          <div style={{ position: "absolute", top: 4, left: "50%", transform: "translateX(-50%)", fontSize: 10, color: padColor, fontFamily: "monospace" }}>
            {padding.top}
          </div>
          {/* Bottom */}
          <div style={{ position: "absolute", bottom: 4, left: "50%", transform: "translateX(-50%)", fontSize: 10, color: padColor, fontFamily: "monospace" }}>
            {padding.bottom}
          </div>
          {/* Left */}
          <div style={{ position: "absolute", left: 6, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: padColor, fontFamily: "monospace" }}>
            {padding.left}
          </div>
          {/* Right */}
          <div style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: padColor, fontFamily: "monospace" }}>
            {padding.right}
          </div>

          {/* Inner content box */}
          <div style={{
            background: "#1a1a2e", border: "1px solid #2d2d5e", borderRadius: 3,
            width: 100, height: 44, display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ fontSize: 10, color: "#555", fontFamily: "monospace" }}>content</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CSS code block ───────────────────────────────────────────────────────────
function CssBlock({ lines, onCopy: _ }: { lines: { prop: string; val: string }[]; onCopy: () => void }) {
  return (
    <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 6, padding: "10px 12px" }}>
      {lines.map((line, i) => (
        <div key={i} style={{ display: "flex", gap: 8, lineHeight: 1.8 }}>
          <span style={{ fontSize: 11, color: "#555", userSelect: "none", minWidth: 14, textAlign: "right", fontFamily: "monospace" }}>{i + 1}</span>
          <span style={{ fontSize: 11, fontFamily: "monospace" }}>
            <span style={{ color: "#7dd3fc" }}>{line.prop}</span>
            <span style={{ color: "#666" }}>: </span>
            <span style={{ color: "#c084fc" }}>{line.val}</span>
            <span style={{ color: "#666" }}>;</span>
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Color swatch ─────────────────────────────────────────────────────────────
function ColorSwatch({ label, color }: { label: string; color: string }) {
  const [copied, setCopied] = useState(false);
  const isHex = isHexColor(color);
  const copy = () => {
    navigator.clipboard.writeText(color);
    showCopyToast(color);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <button onClick={copy} style={{
      display: "flex", alignItems: "center", gap: 7, minWidth: 0,
      background: "#111", border: "1px solid #1e1e1e", borderRadius: 6,
      padding: "8px 10px", cursor: "pointer", textAlign: "left", width: "100%",
    }}>
      <span style={{
        width: 20, height: 20, borderRadius: 4, flexShrink: 0,
        background: color, border: "1px solid rgba(255,255,255,0.08)",
      }} />
      <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0, overflow: "hidden" }}>
        <span style={{ fontSize: 10, color: "#777" }}>{label}</span>
        <span className="mono" style={{ fontSize: 10, color: copied ? "#a78bfa" : "#aaa", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {copied ? "copied" : color}
        </span>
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
      <span style={{ fontSize: 11, color: "#777" }}>{label}</span>
      <span className="mono" style={{ fontSize: 11, color: copied ? "#a78bfa" : "#aaa" }}>{copied ? "copied" : value}</span>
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
function ViewToggle({ view, onChange }: { view: "list" | "code"; onChange: (v: "list" | "code") => void }) {
  return (
    <div style={{ display: "flex", gap: 2, background: "#111", border: "1px solid #222", borderRadius: 7, padding: 2 }}>
      {(["list", "code"] as const).map(v => (
        <button key={v} onClick={() => onChange(v)} style={{
          height: 24, padding: "0 10px", borderRadius: 5, border: "none", cursor: "pointer",
          background: view === v ? "#1e1e1e" : "transparent",
          color: view === v ? "#ccc" : "#444",
          fontSize: 11, fontWeight: 500, fontFamily: '"Satoshi", sans-serif',
          textTransform: "capitalize",
        }}>{v}</button>
      ))}
    </div>
  );
}

// ─── Layout prop row ───────────────────────────────────────────────────────────
function LayoutRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "5px 0", background: highlight ? "#1e1e1e" : "transparent",
      borderBottom: "1px solid #181818",
    }}>
      <span style={{ fontSize: 11, color: "#777" }}>{label}</span>
      <span style={{ fontSize: 11, color: "#bbb", fontFamily: "monospace" }}>{value}</span>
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
  const cssLines = (token.extra ?? []).map(r => ({ prop: r.label, val: r.value }));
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

// ─── Main token view ──────────────────────────────────────────────────────────
function TokenInspect({ token }: {
  token: { cssVar: string; value: string; extra?: { label: string; value: string }[]; states?: { label: string; props: { key: string; value: string }[] }[] };
}) {
  if (token.cssVar.startsWith("--color-")) return <ColorTokenInspect token={token} />;
  if (token.cssVar.startsWith("--btn-") || token.cssVar.startsWith("--input-")) return <ComponentTokenInspect token={token} />;
  return <FoundationTokenInspect token={token} />;
}

function ComponentTokenInspect({ token }: {
  token: { cssVar: string; value: string; extra?: { label: string; value: string }[]; states?: { label: string; props: { key: string; value: string }[] }[] };
}) {
  const [view, setView] = useState<"list" | "code">("list");
  const stateName = token.value.includes(" · ") ? token.value.split(" · ")[1] : "Default";

  const cssLines: { prop: string; val: string }[] = (token.extra ?? []).map(r => ({ prop: r.label, val: r.value }));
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
    padding && { label: "Padding", value: padding, highlight: true },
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

  const variantLabel = token.cssVar.startsWith("--btn-")
    ? token.cssVar.replace("--btn-", "").replace(/-bg|-border|-color/g, "")
    : token.cssVar;

  const componentName = token.cssVar.startsWith("--btn-") ? "Button" : token.cssVar.startsWith("--input-") ? "Input" : "Component";

  return (
    <div>
      {/* Header row */}
      <div style={{ padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #1e1e1e" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#ccc" }}>{variantLabel}</span>
          <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 7px", borderRadius: 20, background: "#1e1e1e", color: "#555", border: "1px solid #252525", textTransform: "capitalize" }}>{stateName}</span>
        </div>
        <ViewToggle view={view} onChange={setView} />
      </div>

      {/* Component information */}
      <PanelSection title="Component information">
        <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 8, padding: "20px 16px", marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            padding: "0 16px", height: 36, borderRadius: 8, fontSize: 13, fontWeight: 500,
            fontFamily: '"Satoshi", sans-serif',
            background: bgColor ?? "#E8531A", color: textColor ?? "#fff",
            border: borderVal ?? "none",
          }}>{variantLabel}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <LayoutRow label="Type"  value={componentName} />
          <LayoutRow label="Variant" value={variantLabel} />
          <LayoutRow label="State" value={stateName} />
        </div>
      </PanelSection>

      {view === "list" ? (
        <>
          {/* Layout section */}
          <PanelSection title="Layout">
            {(token.cssVar.startsWith("--btn-") || token.cssVar.startsWith("--input-")) && (
              <div style={{ marginBottom: 12 }}>
                <BoxModel padding={{ top: 8, right: 14, bottom: 8, left: 14 }} />
              </div>
            )}
            {layoutProps.map(p => <LayoutRow key={p.label} label={p.label} value={p.value} highlight={p.highlight} />)}
          </PanelSection>

          {/* Colors section */}
          {(bgColor || textColor || borderColor) && (
            <PanelSection title="Colors">
              {bgColor && (
                <div style={{ marginBottom: 10 }}>
                  <p style={{ fontSize: 10, color: "#777", marginBottom: 6 }}>Background</p>
                  <ColorSwatch label="Fill" color={bgColor} />
                </div>
              )}
              {textColor && (
                <div style={{ marginBottom: 10 }}>
                  <p style={{ fontSize: 10, color: "#777", marginBottom: 6 }}>Text</p>
                  <ColorSwatch label="Color" color={textColor} />
                </div>
              )}
              {borderColor && (
                <div>
                  <p style={{ fontSize: 10, color: "#777", marginBottom: 6 }}>Border</p>
                  <ColorSwatch label="Border" color={borderColor} />
                </div>
              )}
            </PanelSection>
          )}

          {/* Generic extra props for non-component tokens (colors, typography, etc.) */}
          {!token.cssVar.startsWith("--btn-") && !token.cssVar.startsWith("--input-") && cssLines.length > 0 && (
            <PanelSection title="Properties" onCopy={copy}>
              <CssBlock lines={cssLines} onCopy={copy} />
            </PanelSection>
          )}

          {/* States */}
          {token.states && token.states.length > 0 && (
            <PanelSection title="States" defaultOpen={false}>
              {token.states.map(s => <StateRow key={s.label} state={s} />)}
            </PanelSection>
          )}
        </>
      ) : (
        <>
          {/* Layout code */}
          {layoutLines.length > 0 && (
            <PanelSection title="Layout" onCopy={() => { const t = layoutLines.map(l => `${l.prop}: ${l.val};`).join("\n"); navigator.clipboard.writeText(t); showCopyToast(t); }}>
              <CssBlock lines={layoutLines} onCopy={copy} />
            </PanelSection>
          )}

          {/* Style code */}
          {styleLines.length > 0 && (
            <PanelSection title="Style" onCopy={() => { const t = styleLines.map(l => `${l.prop}: ${l.val};`).join("\n"); navigator.clipboard.writeText(t); showCopyToast(t); }}>
              <CssBlock lines={styleLines} onCopy={copy} />
            </PanelSection>
          )}

          {/* States */}
          {token.states && token.states.length > 0 && (
            <PanelSection title="States" defaultOpen={false}>
              {token.states.map(s => <StateRow key={s.label} state={s} />)}
            </PanelSection>
          )}
        </>
      )}
    </div>
  );
}

// ─── Panel shell ──────────────────────────────────────────────────────────────
export default function DevPanel() {
  const { enabled, activeToken, toggle, pin, setActiveToken } = useDevMode();
  const closePanel = () => { pin(null); setActiveToken(null); toggle(); };

  return (
    <>

      {/* Panel */}
      <aside style={{
        width: enabled ? 280 : 0, minWidth: enabled ? 280 : 0,
        height: "100vh", overflow: "hidden",
        background: "#161616", borderLeft: enabled ? "1px solid #252525" : "none",
        display: "flex", flexDirection: "column", flexShrink: 0,
        transition: "width 0.25s cubic-bezier(0.4,0,0.2,1), min-width 0.25s cubic-bezier(0.4,0,0.2,1)",
        fontFamily: '"Satoshi", -apple-system, sans-serif',
      }}>
        <div style={{ width: 280, height: "100%", display: "flex", flexDirection: "column" }}>

          {/* Header */}
          <div style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", borderBottom: "1px solid #1e1e1e", flexShrink: 0 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: "#999" }}>Inspect</span>
            <button onClick={closePanel}
              style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", borderRadius: 5, padding: "4px 8px", cursor: "pointer", color: "#444", fontFamily: '"Satoshi", sans-serif', fontSize: 11 }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#888"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "#444"}
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M1 1l8 8M9 1L1 9"/>
              </svg>
            </button>
          </div>

          {/* Body */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {!activeToken ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 8, paddingBottom: 80 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2a2a2a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 15l6 6m-6-6a7 7 0 10-14 0 7 7 0 0014 0z"/>
                </svg>
                <p style={{ fontSize: 11, color: "#555" }}>Click an element to inspect</p>
              </div>
            ) : (
              <TokenInspect token={activeToken} />
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
