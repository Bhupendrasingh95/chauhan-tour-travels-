import { SERVICES } from "@/data/siteData";

export default function Services() {
  return (
    <section id="services">
      <h2 className="section-title">Our Services</h2>

      <div className="services">
        {SERVICES.map((service) => (
          <div className="service-card" key={service.title}>
            <div className="icon">{service.icon}</div>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
