import type { Metadata, Viewport } from "next";
import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { OfflineSyncProvider } from "@/components/pwa/OfflineSyncProvider";
import "./globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-source-sans",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-source-serif",
  display: "swap",
});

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
    <html
      lang="en"
      className={`h-full antialiased ${sourceSans.variable} ${sourceSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[#FFFFFF] text-[#0B1F3A] dark:bg-[#0B1320] dark:text-slate-100 selection:bg-[#1D4ED8]/15 selection:text-[#0B1F3A] dark:selection:text-blue-200 overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#0B1F3A] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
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
