import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { DevModeProvider } from "@/context/DevModeContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { DevContent } from "@/components/DevModeShell";
import DevPanel from "@/components/DevPanel";
import { CopyToast } from "@/components/CopyToast";

export const metadata: Metadata = {
  title: "Design System",
  description: "Design system documentation and playground",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: "dark" }}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link href="https://api.fontshare.com/v2/css?f[]=satoshi@900,700,500,400&display=swap" rel="stylesheet" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        <ThemeProvider>
          <DevModeProvider>
            <Sidebar />
            <DevContent>{children}</DevContent>
            <DevPanel />
            <CopyToast />
          </DevModeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
