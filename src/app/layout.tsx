import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://sarthak-portfolio-website-nine.vercel.app"),
  title: { default: "Sarthak Sethi", template: "%s · Sarthak Sethi" },
  description: "Portfolio and build log of Sarthak Sethi — B.Tech CSE student at IIIT Vadodara.",
  openGraph: {
    title: "Sarthak Sethi — Portfolio",
    description: "Portfolio and build log of Sarthak Sethi — B.Tech CSE student at IIIT Vadodara.",
    type: "website",
    images: [{ url: "/images/sarthak-photo.jpeg", alt: "Sarthak Sethi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sarthak Sethi — Portfolio",
    description: "Portfolio and build log of Sarthak Sethi — B.Tech CSE student at IIIT Vadodara.",
    images: ["/images/sarthak-photo.jpeg"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html className={`${geistSans.variable} ${geistMono.variable}`} lang="en">
      <body>
        <div className="ambient-grid" aria-hidden="true" />
        <header className="site-header">
          <div>
            <span className="signal-dot" aria-hidden="true" />
            <strong>Sarthak Sethi</strong>
          </div>
          <p>PORTFOLIO / BUILD LOG</p>
        </header>
        <div className="app-shell">
          <Sidebar />
          <main className="main-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
