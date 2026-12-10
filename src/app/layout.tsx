import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ride Wrapped 2026 · a concept for Ather",
  description: "Your year on an Ather, as a story you can share. A creative-tech concept prototype, not affiliated with Ather Energy.",
};

export const viewport: Viewport = { themeColor: "#0b0f14", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
