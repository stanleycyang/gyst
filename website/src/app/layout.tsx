import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "gyst - Get Your Sh*t Together",
  description:
    "AI-powered developer toolkit for your terminal. Natural language git, code review with auto-fix, code roasting, error explanations, and more.",
  keywords: [
    "CLI",
    "AI",
    "developer tools",
    "git",
    "code review",
    "terminal",
  ],
  openGraph: {
    title: "gyst - AI-Powered Developer CLI",
    description:
      "7 AI-powered commands for your terminal. Natural language git, code review with auto-fix, roasting, error explanations, standup generation, and more.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
