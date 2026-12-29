import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./globals.css";
import { Backdrop } from "@/components/Backdrop";

export const metadata: Metadata = {
  title: "Deep Cut",
  description: "A party trivia game for the TV and your phones, where rare answers score more.",
  // The game speaks every player's language itself. A browser's translator garbles it, room codes included.
  other: { google: "notranslate" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1b3d33" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" translate="no" className="notranslate" suppressHydrationWarning>
      <body>
        <Backdrop />
        <main className="shell">{children}</main>
      </body>
    </html>
  );
}
