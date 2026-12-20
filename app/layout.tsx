import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deep Cut",
  description: "A daily trivia game where rare answers score more.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f6f1e6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="shell">{children}</main>
      </body>
    </html>
  );
}
