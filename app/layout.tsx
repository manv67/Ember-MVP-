import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { Providers } from "./providers";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: {
    default: "Ember — Safe, strong & secure",
    template: "%s · Ember",
  },
  description:
    "Simple parental controls that turn screen time into earned time. Children earn minutes by completing tasks, with clear limits and calm bedtime rules.",
  applicationName: "Ember",
  appleWebApp: { title: "Ember", statusBarStyle: "default" },
  icons: {
    // served from /public: byte-identical everywhere, and readable by every
    // crawler (PNG fallbacks for browsers and iOS that ignore SVG favicons)
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#F8F5F0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
