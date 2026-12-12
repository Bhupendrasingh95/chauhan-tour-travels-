"use client";

import { ReactNode, useState } from "react";
import BookingSection from "./BookingSection";
import CarsSection from "./CarsSection";

interface CarsAndBookingWrapperProps {
  children: ReactNode;
}

export default function CarsAndBookingWrapper({
  children,
}: CarsAndBookingWrapperProps) {
  const [selectedVehicle, setSelectedVehicle] = useState("");

  function handleSelectVehicle(vehicleName: string) {
    setSelectedVehicle(vehicleName);
    const bookingEl = document.getElementById("booking");
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <>
      <CarsSection onSelectVehicle={handleSelectVehicle} />
      {children}
      <BookingSection
        selectedVehicle={selectedVehicle}
        onVehicleChange={setSelectedVehicle}
      />
    </>
  );
}
