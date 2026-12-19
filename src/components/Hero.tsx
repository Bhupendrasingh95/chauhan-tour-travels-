import { PHONE_TEL } from "@/data/siteData";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden px-4 pt-24 pb-16 text-center sm:px-6 sm:pt-28 lg:py-28"
    >
      <img
        src="/images/hero.jpg"
        alt="Chauhan Tour and Travels"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-br from-[#00143c]/85 via-[#092b63]/65 to-black/50" />

      <div className="relative z-10 mx-auto max-w-3xl text-white">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm sm:text-sm">
          📍 Ahmedabad, Gujarat
        </div>

        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
          Travel With Chauhan Tour &amp; Travels
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base md:text-lg">
          Ahmedabad&apos;s trusted travel service for Car Rental, Airport Pickup
          &amp; Drop, Outstation Cabs, and Customized Tour Packages.
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
          <a
            href="#booking"
            className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#25d366] px-7 py-3 text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#1ebe5b]"
          >
            📅 Book Now
          </a>

          <a
            href={PHONE_TEL}
            className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-white/30 bg-white/15 px-7 py-3 text-base font-bold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/25"
          >
            📞 Call Now
          </a>
        </div>
      </div>
    </section>
  );
}
