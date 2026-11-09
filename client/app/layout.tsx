import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Providers } from "./providers";
import { SITE } from "./types";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${SITE.name}. Sneakers and fitness wear`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
