import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chauhan Tour & Travels | Car Rental & Tour Packages in Ahmedabad",
  description:
    "Chauhan Tour & Travels Ahmedabad - Car Rental, Airport Pickup & Drop, Outstation Taxi, Tempo Traveller, Bus और Tour Packages की सुविधा।",
  keywords:
    "Chauhan Tour & Travels, Car Rental Ahmedabad, Taxi Service Ahmedabad, Airport Taxi, Outstation Cab, Tempo Traveller, Bus Rental, Gujarat Tour Packages",
  robots: "index, follow",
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
