import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlagKit — Feature flags for indie SaaS",
  description: "Simple, affordable feature flags for indie SaaS teams.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
