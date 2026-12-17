import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CEE Nepal | Medical Entrance & Science Learning Platform",
    template: "%s | CEE Nepal",
  },
  description:
    "Focused preparation platform for Nepalese students across CEE / MECEE-BL, NEB Class 11 & 12 PCB, and PRC pathways.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
