"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { label: string; href: string };
type NavSection = { title: string; items: NavItem[] };

const nav: NavSection[] = [
  {
    title: "Foundations",
    items: [
      { label: "Colors",     href: "/foundations/colors"     },
      { label: "Typography", href: "/foundations/typography" },
      { label: "Spacing",    href: "/foundations/spacing"    },
      { label: "Radius",     href: "/foundations/radius"     },
    ],
  },
  {
    title: "Components",
    items: [
      { label: "Accordion",   href: "/components/accordion"   },
      { label: "Alert",       href: "/components/alert"       },
      { label: "Avatar",      href: "/components/avatar"      },
      { label: "Badge",       href: "/components/badge"       },
      { label: "Breadcrumb",  href: "/components/breadcrumb"  },
      { label: "Button",      href: "/components/button"      },
      { label: "Card",        href: "/components/card"        },
      { label: "Checkbox",    href: "/components/checkbox"    },
      { label: "Drawer",      href: "/components/drawer"      },
      { label: "Input",       href: "/components/input"       },
      { label: "Modal",       href: "/components/modal"       },
      { label: "Pagination",  href: "/components/pagination"  },
      { label: "Progress",    href: "/components/progress"    },
      { label: "Radio",       href: "/components/radio"       },
      { label: "Select",      href: "/components/select"      },
      { label: "Skeleton",    href: "/components/skeleton"    },
      { label: "Slider",      href: "/components/slider"      },
      { label: "Spinner",     href: "/components/spinner"     },
      { label: "Table",       href: "/components/table"       },
      { label: "Tabs",        href: "/components/tabs"        },
      { label: "Tag",         href: "/components/tag"         },
      { label: "Textarea",    href: "/components/textarea"    },
      { label: "Toast",       href: "/components/toast"       },
      { label: "Toggle",      href: "/components/toggle"      },
      { label: "Tooltip",     href: "/components/tooltip"     },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: "var(--sidebar-width)",
        minWidth: "var(--sidebar-width)",
        height: "100vh",
        padding: "12px 10px",
        background: "transparent",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Floating nav card — full height, wordmark inside */}
      <div
        style={{
          background: "var(--bg-surface)",
          borderRadius: 12,
          display: "flex",
          flexDirection: "column",
          flex: 1,
          overflow: "hidden",
          boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
        }}
      >
        {/* Wordmark header */}
        <div
          style={{
            height: 52,
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            borderBottom: "1px solid var(--border)",
            flexShrink: 0,
          }}
        >
          <span
            className="mono"
            style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", letterSpacing: "0.01em" }}
          >
            design-system
          </span>
        </div>

        {/* Nav items */}
        <nav style={{ padding: "20px 8px 0", overflowY: "auto", flex: 1 }}>
          {nav.map((section, si) => (
            <div key={section.title} style={{ marginBottom: si < nav.length - 1 ? 28 : 0 }}>
              <p
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--text-tertiary)",
                  padding: "0 10px",
                  marginBottom: 6,
                }}
              >
                {section.title}
              </p>

              {section.items.length === 0 ? (
                <p style={{ fontSize: 12, color: "var(--text-tertiary)", padding: "6px 10px", fontStyle: "italic" }}>
                  Coming soon
                </p>
              ) : (
                section.items.map((item) => (
                  <NavLink key={item.href} href={item.href} label={item.label} active={pathname === item.href} />
                ))
              )}
            </div>
          ))}
        </nav>

      </div>
    </aside>
  );
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        padding: "6px 10px",
        fontSize: 13,
        fontWeight: active ? 500 : 400,
        color: active ? "var(--text-primary)" : "var(--text-secondary)",
        textDecoration: "none",
        borderRadius: 7,
        background: active ? "var(--bg-elevated)" : "transparent",
        transition: "background 0.1s, color 0.1s",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        if (!active) { el.style.background = "var(--bg-elevated)"; el.style.color = "var(--text-primary)"; }
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        if (!active) { el.style.background = "transparent"; el.style.color = "var(--text-secondary)"; }
      }}
    >
      {active && (
        <span style={{
          position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)",
          width: 3, height: 16, background: "var(--text-primary)", borderRadius: "0 2px 2px 0",
        }} />
      )}
      <span style={{ paddingLeft: active ? 8 : 0, transition: "padding 0.1s" }}>{label}</span>
    </Link>
  );
}
