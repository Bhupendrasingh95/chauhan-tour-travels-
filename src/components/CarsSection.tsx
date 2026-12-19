"use client";

import { useQuery } from "convex/react";
import { useConvexConfigured } from "@/components/ConvexClientProvider";
import { VEHICLES, VehicleItem } from "@/data/siteData";
import { listPublicVehiclesRef } from "@/lib/convexRefs";

interface CarsSectionProps {
  onSelectVehicle: (vehicleName: string) => void;
}

function CarsGrid({
  cars,
  onSelectVehicle,
}: {
  cars: VehicleItem[];
  onSelectVehicle: (vehicleName: string) => void;
}) {
  return (
    <section
      id="cars"
      className="bg-[#eef3f9] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px]">
        <h2 className="mb-8 text-center text-2xl font-extrabold text-[#092b63] sm:mb-10 sm:text-3xl lg:text-4xl">
          🚗 Cars Available
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {cars.map((car) => (
            <div
              key={car.id}
              className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70 transition duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <img
                src={car.image}
                alt={car.alt}
                loading="lazy"
                decoding="async"
                className="h-52 w-full object-cover sm:h-56"
              />
              <div className="flex flex-1 flex-col p-5 text-center sm:p-6">
                <h3 className="text-xl font-bold text-[#092b63]">{car.name}</h3>
                <p className="mt-1.5 text-sm font-semibold text-slate-700">
                  {car.models}
                </p>
                <p className="mt-1 text-sm text-slate-500">{car.subtitle}</p>
                <p className="mt-3 text-base font-bold text-[#146c38]">
                  {car.price}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectVehicle(car.name)}
                  className="mt-4 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#25d366] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1ebe5b]"
                >
                  📲 Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CarsSectionWithConvex({ onSelectVehicle }: CarsSectionProps) {
  const convexVehicles = useQuery(listPublicVehiclesRef, {});

  const cars: VehicleItem[] =
    convexVehicles === undefined
      ? VEHICLES
      : convexVehicles.map((v) => ({
          id: v._id,
          name: v.name,
          image: v.image,
          alt: v.alt,
          models: v.models,
          subtitle: v.subtitle,
          price: v.price,
        }));

  return <CarsGrid cars={cars} onSelectVehicle={onSelectVehicle} />;
}

export default function CarsSection({ onSelectVehicle }: CarsSectionProps) {
  const isConvexConfigured = useConvexConfigured();
  if (!isConvexConfigured) {
    return <CarsGrid cars={VEHICLES} onSelectVehicle={onSelectVehicle} />;
  }
  return <CarsSectionWithConvex onSelectVehicle={onSelectVehicle} />;
}
