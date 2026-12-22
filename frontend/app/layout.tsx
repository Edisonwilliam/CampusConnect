import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { CartProvider } from "./components/CartContent";
import { AuthProvider } from "./components/AuthProvider";
import MotionProvider from "./components/MotionProvider";
import { ToastProvider } from "./components/ToastProvider";
import { ConfirmProvider } from "./components/ConfirmModal";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CampusConnect - Student Marketplace, Housing & Campus Directory",
    template: "%s | CampusConnect",
  },
  description:
    "Buy and sell student gear, browse verified off-campus accommodation, hire campus service providers, and join study groups across your university.",
  openGraph: {
    type: "website",
    title: "CampusConnect - Student Marketplace, Housing & Campus Directory",
    description:
      "Student-to-student marketplace, accommodation listings, campus services, and course study groups.",
    siteName: "CampusConnect",
    images: [{ url: "/hero.jpg", width: 1200, height: 630, alt: "CampusConnect" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CampusConnect - Student Marketplace, Housing & Campus Directory",
    description:
      "Student-to-student marketplace, accommodation listings, campus services, and study groups.",
    images: ["/hero.jpg"],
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
      suppressHydrationWarning
      className={`${fraunces.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-paper text-[var(--ink-primary)]"
      >
        <MotionProvider>
          <ToastProvider>
            <ConfirmProvider>
              <CartProvider>
                <AuthProvider>
                  <Navbar />
                  <div className="flex-1">{children}</div>
                  <Footer />
                </AuthProvider>
              </CartProvider>
            </ConfirmProvider>
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
