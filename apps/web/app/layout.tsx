import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlagKit — Feature Flags for Indie SaaS",
  description:
    "Ship features safely with instant rollouts, targeted rollouts, and A/B tests. $9/mo vs LaunchDarkly's $200+.",
  openGraph: {
    title: "FlagKit",
    description: "Feature flags built for indie SaaS founders",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
