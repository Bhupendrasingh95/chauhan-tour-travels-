import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#092b63] text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 text-center sm:grid-cols-2 sm:px-6 sm:text-left lg:grid-cols-4 lg:px-8 2xl:max-w-[1400px]">
        <div>
          <img
            src="/images/logo.png"
            alt="Chauhan Tour & Travels Logo"
            loading="lazy"
            decoding="async"
            className="mx-auto mb-3 h-14 w-14 rounded-full border-2 border-white object-cover sm:mx-0"
          />
          <h3 className="text-lg font-bold">Chauhan Tour &amp; Travels</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/80">
            Your trusted travel partner for comfortable, safe and reliable
            journeys.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="mb-1 text-lg font-bold">Quick Links</h3>
          <a href="#home" className="text-sm text-white/85 hover:text-[#25d366]">
            Home
          </a>
          <a href="#cars" className="text-sm text-white/85 hover:text-[#25d366]">
            Cars Available
          </a>
          <a
            href="#booking"
            className="text-sm text-white/85 hover:text-[#25d366]"
          >
            Book Now
          </a>
          <a
            href="#contact"
            className="text-sm text-white/85 hover:text-[#25d366]"
          >
            Contact Us
          </a>
          <Link
            href="/admin"
            className="text-sm text-white/85 hover:text-[#25d366]"
          >
            Admin Panel
          </Link>
        </div>

        <div className="flex flex-col gap-1.5 text-sm text-white/85">
          <h3 className="mb-1 text-lg font-bold text-white">Our Services</h3>
          <p>🚗 Car Rental</p>
          <p>✈️ Airport Pickup &amp; Drop</p>
          <p>🚕 Outstation Taxi</p>
          <p>🚌 Tempo Traveller &amp; Bus</p>
          <p>🌴 Tour Packages</p>
        </div>

        <div className="flex flex-col gap-1.5 text-sm text-white/85">
          <h3 className="mb-1 text-lg font-bold text-white">Contact Us</h3>
          <p>📞 Call for Booking</p>
          <p>💬 WhatsApp Booking</p>
          <p>📧 Email Support</p>
          <p>📍 Ahmedabad, Gujarat</p>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#061e47] px-4 py-4 text-center text-xs text-white/75 sm:text-sm">
        <p>© 2026 Chauhan Tour &amp; Travels. All Rights Reserved.</p>
        <p className="mt-0.5">Explore More... Travel Together...</p>
      </div>
    </footer>
  );
}
