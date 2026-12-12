import Link from "next/link";

export default function Footer() {
  return (
    <footer className="premium-footer">
      <div className="footer-container">
        <div className="footer-brand">
          <img
            src="/images/logo.png"
            alt="Chauhan Tour & Travels Logo"
          />

          <h3>Chauhan Tour &amp; Travels</h3>

          <p>
            Your trusted travel partner for comfortable, safe and reliable
            journeys.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>

          <a href="#home">Home</a>
          <a href="#cars">Cars Available</a>
          <a href="#booking">Book Now</a>
          <a href="#contact">Contact Us</a>
          <Link href="/admin">Admin Panel</Link>
        </div>

        <div className="footer-services">
          <h3>Our Services</h3>

          <p>🚗 Car Rental</p>
          <p>✈️ Airport Pickup &amp; Drop</p>
          <p>🚕 Outstation Taxi</p>
          <p>🚌 Tempo Traveller &amp; Bus</p>
          <p>🌴 Tour Packages</p>
        </div>

        <div className="footer-contact">
          <h3>Contact Us</h3>

          <p>📞 Call for Booking</p>
          <p>💬 WhatsApp Booking</p>
          <p>📧 Email Support</p>
          <p>📍 Ahmedabad, Gujarat</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Chauhan Tour &amp; Travels. All Rights Reserved.</p>
        <p>Explore More... Travel Together...</p>
      </div>
    </footer>
  );
}
