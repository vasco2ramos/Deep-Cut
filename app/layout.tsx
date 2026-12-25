import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./globals.css";
import { Backdrop } from "@/components/Backdrop";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "Deep Cut",
  description: "A daily trivia game where rare answers score more.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1b3d33" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Backdrop />
        <Providers>
          <main className="shell">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
