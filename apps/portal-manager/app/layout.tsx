import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Manager",
  description: "SitecoreAI Marketplace tools for the portal: picker, setup, theme panel, and feed info.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
