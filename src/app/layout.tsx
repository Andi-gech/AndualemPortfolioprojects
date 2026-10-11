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

  // ── Core SEO ──────────────────────────────────────────────────────────────
  title: "Andualem Getachew | Full-Stack Developer & Software Engineer",
  description:
    "Portfolio of Andualem Getachew — Full-Stack Developer specializing in React, React Native, Node.js, MongoDB, and scalable web & mobile applications built in Ethiopia.",
  keywords: [
    "Andualem Getachew",
    "Full-Stack Developer",
    "Software Engineer",
    "React Developer",
    "React Native",
    "Node.js",
    "Next.js Portfolio",
    "TypeScript",
    "MongoDB",
    "Ethiopia Developer",
    "Mobile App Developer",
  ],
  authors: [{ name: "Andualem Getachew", url: "https://andualem.dev" }],
  creator: "Andualem Getachew",
  publisher: "Andualem Getachew",
  category: "Technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://andualem.dev",
  },

  // ── Open Graph — Facebook · LinkedIn · WhatsApp · Discord ─────────────────
  openGraph: {
    type: "website",
    url: "https://andualem.dev",
    siteName: "Andualem Getachew — Portfolio",
    locale: "en_US",
    title: "Andualem Getachew | Full-Stack Developer",
    description:
      "Full-Stack Developer crafting scalable web & mobile apps with React, React Native, Node.js, and MongoDB. Based in Ethiopia.",
    images: [
      {
        url: "/images/avatars.jpg",
        width: 1200,
        height: 630,
        alt: "Andualem Getachew — Full-Stack Developer",
        type: "image/jpeg",
      },
    ],
  },

  // ── Twitter / X Card ──────────────────────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    site: "@andualem_dev",
    creator: "@andualem_dev",
    title: "Andualem Getachew | Full-Stack Developer",
    description:
      "Full-Stack Developer crafting scalable web & mobile apps with React, React Native, Node.js, and MongoDB.",
    images: [
      {
        url: "/images/avatars.jpg",
        alt: "Andualem Getachew — Full-Stack Developer",
      },
    ],
  },

  // ── App / PWA icons ───────────────────────────────────────────────────────
  icons: {
    icon: [
      { url: "/icon.jpg", type: "image/jpeg" },
    ],
    apple: [
      { url: "/images/avatars.jpg", sizes: "180x180", type: "image/jpeg" },
    ],
    shortcut: "/icon.jpg",
  },

  // ── Verification (add tokens when ready) ──────────────────────────────────
  // verification: {
  //   google: "YOUR_GOOGLE_SEARCH_CONSOLE_TOKEN",
  // },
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
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800;900&display=swap"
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
