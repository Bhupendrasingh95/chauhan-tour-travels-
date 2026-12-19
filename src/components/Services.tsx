import { SERVICES } from "@/data/siteData";

export default function Services() {
  return (
    <section
      id="services"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 2xl:max-w-[1400px]"
    >
      <h2 className="mb-8 text-center text-2xl font-extrabold text-[#092b63] sm:mb-10 sm:text-3xl lg:text-4xl">
        Our Services
      </h2>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {SERVICES.map((service) => (
          <div
            key={service.title}
            className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200/70 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f0ff] text-3xl">
              {service.icon}
            </div>
            <h3 className="mb-2 text-lg font-bold text-[#092b63]">
              {service.title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              {service.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
