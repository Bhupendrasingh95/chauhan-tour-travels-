"use client";

import { FormEvent, useState } from "react";
import { VEHICLE_OPTIONS, WHATSAPP_NUMBER } from "@/data/siteData";

interface BookingSectionProps {
  selectedVehicle: string;
  onVehicleChange: (vehicle: string) => void;
}

export default function BookingSection({
  selectedVehicle,
  onVehicleChange,
}: BookingSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");

  function sendWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text =
      "🚗 Chauhan Tour & Travels Booking\n\n" +
      "Name: " +
      name +
      "\n" +
      "Phone: " +
      phone +
      "\n" +
      "Pickup: " +
      pickup +
      "\n" +
      "Destination: " +
      destination +
      "\n" +
      "Date: " +
      date +
      "\n" +
      "Vehicle: " +
      selectedVehicle +
      "\n" +
      "Requirement: " +
      message;

    window.open(
      "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text),
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <section className="booking" id="booking">
      <h2 className="section-title">Book Your Trip</h2>

      <p className="booking-subtitle">
        Fill in your trip details and send your booking directly on WhatsApp 📲
      </p>

      <form onSubmit={sendWhatsApp}>
        <input
          type="text"
          id="name"
          placeholder="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="tel"
          id="phone"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <input
          type="text"
          id="pickup"
          placeholder="Pickup Location"
          value={pickup}
          onChange={(e) => setPickup(e.target.value)}
          required
        />

        <input
          type="text"
          id="destination"
          placeholder="Destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
        />

        <input
          type="date"
          id="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <select
          id="vehicle"
          value={selectedVehicle}
          onChange={(e) => onVehicleChange(e.target.value)}
          required
        >
          {VEHICLE_OPTIONS.map((opt) => (
            <option key={opt.value || "empty"} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <textarea
          id="message"
          rows={4}
          placeholder="Any special requirement"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button type="submit">📲 Send Booking on WhatsApp</button>
      </form>
    </section>
  );
}
