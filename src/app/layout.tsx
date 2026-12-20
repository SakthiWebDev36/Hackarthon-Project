import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-body",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono-data",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cosmora — Space Data Explorer",
  description:
    "Explore real NASA, NOAA, and ESA space data translated into clear, student-friendly explanations for Grades 6–10.",
  openGraph: {
    title: "Cosmora — Space Data Explorer",
    description:
      "Ask anything about space, paste a NASA or NOAA link, or upload a telescope photo to get grounded explanations.",
    type: "website",
    siteName: "Cosmora",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cosmora — Space Data Explorer",
    description:
      "Translate dense NASA/NOAA links, space weather alerts, and telescope photos into clear student explanations.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${geist.variable} ${geistMono.variable} dark`}
    >
      <body className="antialiased selection:bg-[oklch(0.80_0.15_215/0.3)] selection:text-white">
        {children}
      </body>
    </html>
  );
}
