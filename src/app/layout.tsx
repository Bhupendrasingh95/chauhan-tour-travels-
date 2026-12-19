import type { Metadata } from "next";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://chauhantourtravels.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Chauhan Tour & Travels | Car Rental, Taxi & Tour Packages in Ahmedabad",
    template: "%s | Chauhan Tour & Travels",
  },
  description:
    "Chauhan Tour & Travels Ahmedabad - Trusted 24/7 Car Rental, Ahmedabad Airport Pickup & Drop, Outstation Taxi, Innova Crysta, Tempo Traveller (9 to 20 Seater), Bus Rental, and Gujarat Tour Packages.",
  keywords: [
    "Chauhan Tour & Travels",
    "Chauhan Tour and Travels Ahmedabad",
    "Car Rental Ahmedabad",
    "Taxi Service in Ahmedabad",
    "Ahmedabad Airport Taxi",
    "Ahmedabad Airport Pickup and Drop",
    "Outstation Cab Ahmedabad",
    "Innova Crysta Rental Ahmedabad",
    "Sedan Car Rental Ahmedabad",
    "SUV Rental Ahmedabad",
    "Tempo Traveller Rental Ahmedabad",
    "Bus Rental Ahmedabad",
    "Gujarat Tour Packages",
    "One Way Cab Ahmedabad",
    "Round Trip Taxi Gujarat",
    "Naranpura Taxi Service",
  ],
  authors: [{ name: "Chauhan Tour & Travels" }],
  creator: "Chauhan Tour & Travels",
  publisher: "Chauhan Tour & Travels",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Chauhan Tour & Travels",
    title:
      "Chauhan Tour & Travels | Car Rental, Taxi & Tour Packages in Ahmedabad",
    description:
      "Book clean, comfortable Sedans, SUVs, Innova Crysta, Tempo Travellers, and Buses in Ahmedabad for local, airport transfer, outstation, and Gujarat tour packages.",
    images: [
      {
        url: "/images/hero.jpg",
        width: 1200,
        height: 630,
        alt: "Chauhan Tour & Travels Fleet - Sedan, SUV, Innova, Tempo Traveller & Bus",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Chauhan Tour & Travels | Car Rental, Taxi & Tour Packages in Ahmedabad",
    description:
      "24/7 Car Rental, Airport Transfer, Outstation Taxi, Tempo Traveller & Bus Rental in Ahmedabad, Gujarat.",
    images: ["/images/hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen overflow-x-hidden bg-[#f5f7fb] font-sans text-slate-900 antialiased">
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
