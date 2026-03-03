import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlagKit — Feature Flags for Indie SaaS",
  description: "Feature flags for indie SaaS — boolean flags, percentage rollouts, user targeting. LaunchDarkly for $9/mo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
