import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Easy Resumes",
  description: "Edit and export resumes in the browser — your data stays on your device.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}