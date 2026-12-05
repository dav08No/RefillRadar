import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Space_Grotesk } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/client";
import { t } from "@/lib/i18n/de-CH";
import "./globals.css";

// Atkinson Hyperlegible: entwickelt für bestmögliche Lesbarkeit (Braille Institute)
const body = Atkinson_Hyperlegible_Next({ variable: "--font-body", subsets: ["latin"] });
const display = Space_Grotesk({ variable: "--font-display-face", subsets: ["latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: { default: t.app.name, template: `%s · ${t.app.name}` },
  description: t.app.tagline,
  applicationName: t.app.name,
  appleWebApp: { capable: true, title: t.app.name, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg", apple: "/pwa-icons/180" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f4f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f17" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de-CH" className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
