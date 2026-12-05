import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Secret Santa | Kassen Family", template: "%s | Secret Santa" },
  description: "A simple place to organise the Kassen Family Secret Santa draw.",
  robots: { index: false, follow: false }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><div className="site-shell min-h-screen">{children}</div></body></html>;
}
