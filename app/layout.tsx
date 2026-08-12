import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kunduz Kabab | Afghan Restaurant in Concord, CA",
  description:
    "Kunduz Kabab is an Afghan restaurant in Concord serving kabobs, pallau, bolani, dumplings, stews and group plates.",
  keywords: [
    "Kunduz Kabab",
    "Afghan restaurant Concord",
    "Afghan kabob East Bay",
    "Qabili Pallau",
    "Muling Pallau",
    "Bolani",
  ],
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "Kunduz Kabab | Afghan Restaurant in Concord",
    description:
      "Kabobs, pallau, bolani and more, served on Clayton Road in Concord.",
    type: "website",
    locale: "en_US",
    siteName: "Kunduz Kabab",
    images: [
      {
        url: "/images/gallery/hero-table-film-desktop.jpg",
        width: 1920,
        height: 1080,
        alt: "Kabobs, rice and salad from Kunduz Kabab",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Kunduz Kabab | Concord, CA",
    description:
      "Kabobs, pallau, bolani and more, served on Clayton Road in Concord.",
  },
};

export const viewport: Viewport = {
  themeColor: "#070604",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
