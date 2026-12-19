import CarsAndBookingWrapper from "@/components/CarsAndBookingWrapper";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import WhyUs from "@/components/WhyUs";
import { EMAIL_ADDRESS, PHONE_DISPLAY } from "@/data/siteData";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "Chauhan Tour & Travels",
  description:
    "Car Rental, Airport Pickup & Drop, Outstation Taxi, Tempo Traveller, Bus Rental, and Gujarat Tour Packages in Ahmedabad.",
  telephone: `+91${PHONE_DISPLAY}`,
  email: EMAIL_ADDRESS,
  image: "/images/hero.jpg",
  logo: "/images/logo.png",
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "132 Feet Ring Road, Opposite Wali Nath Chowk BRTS Bus Stand, Naranpura - Sola Road",
    addressLocality: "Ahmedabad",
    addressRegion: "Gujarat",
    addressCountry: "IN",
  },
  areaServed: ["Ahmedabad", "Gujarat", "India"],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    opens: "00:00",
    closes: "23:59",
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Header />
      <Hero />
      <Services />
      <CarsAndBookingWrapper>
        <Gallery />
        <WhyUs />
      </CarsAndBookingWrapper>
      <ContactSection />
      <Footer />
    </>
  );
}
