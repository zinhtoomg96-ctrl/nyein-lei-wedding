import type { Metadata, Viewport } from "next";
import { Cinzel, Padauk, Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  variable: "--font-playfair-family",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-cinzel-family",
});

const padauk = Padauk({
  subsets: ["latin", "myanmar"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-padauk-family",
});

export const metadata: Metadata = {
  title: "Nyein Ko Ko & Lei Yee Win — Wedding Invitation",
  description:
    "You are invited to the wedding of Nyein Ko Ko and Lei Yee Win on December 27, 2026 in Tokyo.",
};

export const viewport: Viewport = {
  themeColor: "#1c1712",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cinzel.variable} ${padauk.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
