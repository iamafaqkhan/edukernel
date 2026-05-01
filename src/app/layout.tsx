import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ModeSidebar } from "@/components/ModeSidebar";
import { AiTutor } from "@/components/AiTutor";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0a1e" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://edu-kernel.vercel.app"),
  title: {
    default: "Edu-Kernel | Neuro-Adaptive Learning Platform",
    template: "%s | Edu-Kernel",
  },
  description:
    "Edu-Kernel is a neuro-adaptive learning platform designed for neurodivergent learners. Features ADHD Quest 3D exploration, Autism Logic Maps, and Dyslexia-friendly audio-synced reading with AI tutoring support.",
  keywords: [
    "neurodivergent",
    "adhd",
    "autism",
    "dyslexia",
    "learning",
    "education",
    "adaptive learning",
    "3D learning",
    "AI tutor",
    "accessibility",
  ],
  authors: [{ name: "Edu-Kernel Team" }],
  creator: "Edu-Kernel",
  publisher: "Edu-Kernel",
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
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://edu-kernel.vercel.app",
    siteName: "Edu-Kernel",
    title: "Edu-Kernel | Neuro-Adaptive Learning Platform",
    description:
      "Transform your learning experience with neuro-adaptive technology. ADHD Quest, Autism Maps, and Dyslexia View - all powered by AI.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Edu-Kernel Learning Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Edu-Kernel | Neuro-Adaptive Learning",
    description:
      "AI-powered learning platform for neurodivergent minds. 3D exploration, logic maps, and audio-synced reading.",
    images: ["/twitter-image.png"],
    creator: "@edukernel",
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  verification: {
    google: "your-google-verification-code",
  },
  alternates: {
    canonical: "https://edu-kernel.vercel.app",
  },
  category: "education",
};

export const runtime = "edge";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full overflow-hidden antialiased`}
      suppressHydrationWarning
    >
      <body
        className="h-screen overflow-hidden"
        style={{
          backgroundColor: "var(--background)",
          color: "var(--foreground)",
        }}
      >
        <div className="fixed inset-0 z-0">
          {children}
        </div>
        <div className="fixed inset-0 z-10 pointer-events-none">
          <aside
            className="pointer-events-auto h-screen w-full max-w-xs border-b p-4 backdrop-blur-sm md:w-72 md:border-b-0 md:border-r"
            style={{
              backgroundColor: "rgba(var(--color-surface-rgb), 0.8)",
              borderColor: "var(--color-border)",
            }}
          >
            <ModeSidebar />
          </aside>
        </div>
        <AiTutor />
      </body>
    </html>
  );
}
