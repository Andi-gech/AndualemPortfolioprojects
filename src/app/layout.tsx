import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://andualem.dev"),
  title: "Andualem | Full-Stack Software Engineer & Distributed Systems Architect",
  description: "Portfolio of Andualem: Senior Full-Stack Engineer specializing in high-throughput cloud platforms, Next.js, Node.js, distributed microservices, and modern web applications.",
  keywords: ["Andualem", "Full-Stack Engineer", "Software Architect", "Next.js Portfolio", "React", "TypeScript", "Node.js", "Distributed Systems", "Cloud Engineer"],
  authors: [{ name: "Andualem" }],
  openGraph: {
    title: "Andualem | Full-Stack Software Engineer",
    description: "Building resilient distributed systems, real-time architectures, and high-performance modern web experiences.",
    url: "https://andualem.dev",
    siteName: "Andualem Portfolio",
    images: [
      {
        url: "/images/avatar.jpg",
        width: 800,
        height: 800,
        alt: "Andualem - Full-Stack Software Engineer"
      }
    ],
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/favicon.ico",
  }
};

import AnalyticsTracker from "@/components/AnalyticsTracker";
import AiChatBubble from "@/components/AiChatBubble";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html 
      lang="en" 
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Roboto:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <AnalyticsTracker />
        {children}
        <AiChatBubble />
      </body>
    </html>
  );
}
