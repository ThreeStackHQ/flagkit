import type { Metadata } from "next";
export const metadata: Metadata = { title: "FlagKit", description: "Feature flags for indie SaaS" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
