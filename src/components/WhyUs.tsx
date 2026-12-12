import { WHY_US_ITEMS } from "@/data/siteData";

export default function WhyUs() {
  return (
    <section className="why-us" id="why-us">
      <h2 className="section-title">⭐ Why Choose Us?</h2>

      <div className="why-grid">
        {WHY_US_ITEMS.map((item) => (
          <div className="why-card" key={item.title}>
            <div className="why-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
