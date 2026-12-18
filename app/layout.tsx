import type { Metadata } from "next";
import "@fontsource/press-start-2p/latin.css";
import "./figtree/font.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dev Archetype Quiz | Cyberpunk Dev Registry",
  description: "Answer five questions to discover your developer archetype and unlock a personal Dev ID card.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
