import { GALLERY_ITEMS } from "@/data/siteData";

export default function Gallery() {
  return (
    <section className="gallery" id="gallery">
      <h2 className="section-title">📸 Our Travel Gallery</h2>

      <p className="gallery-subtitle">
        Comfortable vehicles और memorable journeys की कुछ झलकियाँ
      </p>

      <div className="gallery-grid">
        {GALLERY_ITEMS.map((item) => (
          <div className="gallery-item" key={item.caption}>
            <img src={item.image} alt={item.alt} />
            <div className="gallery-caption">{item.caption}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
