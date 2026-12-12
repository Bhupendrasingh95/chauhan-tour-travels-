"use client";

import { VEHICLES } from "@/data/siteData";

interface CarsSectionProps {
  onSelectVehicle: (vehicleName: string) => void;
}

export default function CarsSection({ onSelectVehicle }: CarsSectionProps) {
  return (
    <section className="cars" id="cars">
      <h2 className="section-title">🚗 Cars Available</h2>

      <div className="cars-grid">
        {VEHICLES.map((car) => (
          <div className="car-card" key={car.id}>
            <img src={car.image} alt={car.alt} />
            <h3>{car.name}</h3>
            <p>{car.models}</p>
            <p>{car.subtitle}</p>
            <p className="price">{car.price}</p>
            <button
              type="button"
              className="book-btn"
              onClick={() => onSelectVehicle(car.id)}
            >
              📲 Book Now
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
