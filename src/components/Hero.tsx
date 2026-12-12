import { PHONE_TEL } from "@/data/siteData";

export default function Hero() {
  return (
    <section className="hero" id="home">
      <img
        src="/images/hero.jpg"
        alt="Chauhan Tour and Travels"
        className="hero-image"
      />

      <div className="hero-overlay" />

      <div className="hero-content">
        <div className="hero-badge">📍 Ahmedabad, Gujarat</div>

        <h1>Travel With Chauhan Tour &amp; Travels</h1>

        <p>
          Ahmedabad की trusted travel service. Car Rental, Airport Pickup &amp;
          Drop, Outstation और Tour Packages की सुविधा।
        </p>

        <a className="btn" href="#booking">
          📅 Book Now
        </a>

        <a className="btn call-btn" href={PHONE_TEL}>
          📞 Call Now
        </a>
      </div>
    </section>
  );
}
