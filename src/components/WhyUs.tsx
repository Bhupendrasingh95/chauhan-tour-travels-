import { WHY_US_ITEMS } from "@/data/siteData";

export default function WhyUs() {
  return (
    <section
      id="why-us"
      className="bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px]">
        <h2 className="mb-8 text-center text-2xl font-extrabold text-[#092b63] sm:mb-10 sm:text-3xl lg:text-4xl">
          ⭐ Why Choose Us?
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {WHY_US_ITEMS.map((item) => (
            <div
              key={item.title}
              className="relative overflow-hidden rounded-2xl bg-[#f8faff] p-6 text-center shadow-sm ring-1 ring-slate-200/70 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#092b63] to-[#25d366]" />
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f0ff] text-3xl">
                {item.icon}
              </div>
              <h3 className="mb-2 text-lg font-bold text-[#092b63]">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
