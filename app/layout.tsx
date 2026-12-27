import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/eb-garamond/400.css";
import "@fontsource/eb-garamond/400-italic.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { letter } from "@/data/letter";

export const metadata: Metadata = {
  title: letter.title,
  description: letter.subtitle,
  robots: { index: false, follow: false },
  icons: { icon: "/heart.svg" },
};
export const viewport: Viewport = { themeColor: "#080d19" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
