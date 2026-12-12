import CarsAndBookingWrapper from "@/components/CarsAndBookingWrapper";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import WhyUs from "@/components/WhyUs";

export default function HomePage() {
  return (
    <>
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
