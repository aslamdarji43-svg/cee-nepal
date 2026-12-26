import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { OfflineSyncProvider } from "@/components/pwa/OfflineSyncProvider";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B1F3A",
};

export const metadata: Metadata = {
  title: {
    default: "CEE Nepal | Your Complete CEE Medical Entrance Preparation Platform",
    template: "%s | CEE Nepal",
  },
  description:
    "Nepal's CEE / MECEE-BL medical entrance preparation platform for MBBS and health-science aspirants, featuring structured courses, Smart Notes, chapter-wise MCQs, mock tests, 2021–2026 & IOM PYQs, analytics, and Gemini AI study support.",
  keywords: [
    "CEE preparation Nepal",
    "MECEE-BL preparation",
    "MBBS entrance preparation Nepal",
    "CEE MCQ practice",
    "CEE mock tests",
    "CEE previous-year questions",
  ],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CEE Nepal",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem('cee-nepal-theme')==='dark')document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-[#0F172A] dark:bg-[#0B121D] dark:text-slate-100 transition-colors selection:bg-[#1B6B52]/20 selection:text-[#0F294A] dark:selection:text-emerald-200 overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0F294A] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-md"
        >
          Skip to content
        </a>
        <ThemeProvider>
          {children}
          <OfflineSyncProvider />
        </ThemeProvider>
      </body>
    </html>
  );
}
