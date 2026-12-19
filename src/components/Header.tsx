"use client";

import { useEffect, useState } from "react";
import { PHONE_TEL } from "@/data/siteData";

const NAV_LINKS = [
  { href: "#home", label: "🏠 Home" },
  { href: "#services", label: "🚕 Services" },
  { href: "#cars", label: "🚗 Cars" },
  { href: "#gallery", label: "📸 Gallery" },
  { href: "#booking", label: "📅 Booking" },
  { href: "#contact", label: "📞 Contact" },
];

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 36);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 text-white transition-all duration-300 ${
          scrolled
            ? "border-b border-white/15 bg-[#092b63]/95 shadow-lg backdrop-blur-md"
            : "border-b border-white/15 bg-black/25 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8 2xl:max-w-[1400px]">
          <a
            href="#home"
            className="flex min-w-0 items-center gap-2.5 font-bold tracking-tight"
          >
            <img
              src="/images/logo.png"
              alt="Chauhan Tour & Travels"
              width={48}
              height={48}
              className="h-10 w-10 shrink-0 rounded-full border-2 border-white/90 object-cover shadow-sm sm:h-11 sm:w-11"
            />
            <span className="truncate text-base drop-shadow-sm sm:text-lg lg:text-xl">
              Chauhan Tour &amp; Travels
            </span>
          </a>

          <nav className="hidden items-center gap-1 md:flex lg:gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-white/95 transition hover:bg-white/15 hover:text-[#25d366] lg:text-base"
              >
                {link.label.replace(/^[^\s]+\s/, "")}
              </a>
            ))}
            <a
              href="#booking"
              className="ml-2 hidden rounded-full bg-[#25d366] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#1ebe5b] lg:inline-flex"
            >
              Book Now
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation drawer"
            aria-expanded={drawerOpen}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/15 text-xl text-white backdrop-blur-sm transition hover:bg-white/25 md:hidden"
          >
            ☰
          </button>
        </div>
      </header>

      {/* Mobile Side Drawer Backdrop */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] transition-opacity duration-200 md:hidden ${
          drawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile Side Drawer */}
      <aside
        aria-hidden={!drawerOpen}
        className={`fixed inset-y-0 right-0 z-50 flex w-72 max-w-[82vw] flex-col bg-[#092b63]/95 text-white shadow-2xl backdrop-blur-md transition-transform duration-300 ease-out md:hidden ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/images/logo.png"
              alt="Chauhan Tour & Travels"
              className="h-9 w-9 shrink-0 rounded-full border-2 border-white object-cover"
            />
            <span className="truncate text-sm font-bold">
              Chauhan Tour &amp; Travels
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation drawer"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-lg text-white hover:bg-white/20"
          >
            ✕
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-4">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setDrawerOpen(false)}
              className="rounded-xl px-4 py-3 text-base font-semibold text-white/95 transition hover:bg-white/10 hover:text-[#25d366]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-2.5 border-t border-white/15 p-4">
          <a
            href="#booking"
            onClick={() => setDrawerOpen(false)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#25d366] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1ebe5b]"
          >
            📅 Book Your Trip
          </a>
          <a
            href={PHONE_TEL}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/25"
          >
            📞 Call Now
          </a>
        </div>
      </aside>
    </>
  );
}
