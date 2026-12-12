import {
  EMAIL_ADDRESS,
  MAPS_URL,
  PHONE_DISPLAY,
  PHONE_TEL,
  WHATSAPP_NUMBER,
} from "@/data/siteData";

export default function ContactSection() {
  return (
    <section id="contact">
      <h2 className="section-title">Contact Chauhan Tour &amp; Travels</h2>

      <div className="contact-card">
        <h3>Our Office</h3>

        <p>
          📍 132 Feet Ring Road, Opposite Wali Nath Chowk BRTS Bus Stand,
          Naranpura - Sola Road, Ahmedabad
        </p>

        <p>
          📞 <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
        </p>

        <p>
          📧 <a href={`mailto:${EMAIL_ADDRESS}`}>{EMAIL_ADDRESS}</a>
        </p>

        <div className="contact-buttons">
          <a className="contact-btn" href={PHONE_TEL}>
            📞 Call Us
          </a>

          <a
            className="contact-btn whatsapp-btn"
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            💬 WhatsApp
          </a>

          <a className="contact-btn" href={`mailto:${EMAIL_ADDRESS}`}>
            📧 Email
          </a>

          <a
            className="contact-btn"
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            📍 Get Directions
          </a>
        </div>

        <br />

        <p>📍 Ahmedabad, Gujarat</p>

        <p>Car Rental • Tour Packages • Airport Transfer • Outstation</p>

        <a className="contact-btn" href={PHONE_TEL}>
          📞 Call Us
        </a>
      </div>
    </section>
  );
}
