import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CEE Nepal | Your Complete CEE Medical Entrance Preparation Platform",
    template: "%s | CEE Nepal",
  },
  description:
    "Nepal's CEE / MECEE-BL medical entrance preparation platform for MBBS and health-science aspirants, featuring structured courses, chapter-wise MCQs, mock tests, 2021–2026 & IOM PYQs, analytics, and Gemini AI study support.",
  keywords: [
    "CEE preparation Nepal",
    "MECEE-BL preparation",
    "MBBS entrance preparation Nepal",
    "CEE MCQ practice",
    "CEE mock tests",
    "CEE previous-year questions",
  ],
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
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-[#060f1e] dark:text-slate-100 transition-colors">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
