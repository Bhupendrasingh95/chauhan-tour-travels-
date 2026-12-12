"use client";

import { FormEvent, useState } from "react";
import { useMutation } from "convex/react";
import { VEHICLE_OPTIONS, WHATSAPP_NUMBER } from "@/data/siteData";
import { useConvexConfigured } from "@/components/ConvexClientProvider";
import { createBookingRef, CreateBookingArgs } from "@/lib/convexRefs";

interface BookingSectionProps {
  selectedVehicle: string;
  onVehicleChange: (vehicle: string) => void;
}

interface BookingFormProps extends BookingSectionProps {
  onSaveBooking?: (args: CreateBookingArgs) => Promise<string>;
}

function BookingForm({
  selectedVehicle,
  onVehicleChange,
  onSaveBooking,
}: BookingFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);

    let bookingRef = "";

    if (onSaveBooking) {
      try {
        const bookingId = await onSaveBooking({
          name,
          phone,
          pickup,
          destination,
          date,
          vehicle: selectedVehicle,
          message: message.trim() || undefined,
        });
        bookingRef = bookingId.slice(-6).toUpperCase();
        setStatusMessage({
          type: "success",
          text: `Booking saved! Reference ID: #${bookingRef}. Opening WhatsApp...`,
        });
      } catch {
        setStatusMessage({
          type: "error",
          text: "Could not save to database, but opening WhatsApp to send your booking.",
        });
      }
    }

    const text =
      "🚗 Chauhan Tour & Travels Booking\n\n" +
      (bookingRef ? `Ref: #${bookingRef}\n` : "") +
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

    if (bookingRef) {
      setName("");
      setPhone("");
      setPickup("");
      setDestination("");
      setDate("");
      setMessage("");
      onVehicleChange("");
    }

    setSubmitting(false);
  }

  return (
    <section className="booking" id="booking">
      <h2 className="section-title">Book Your Trip</h2>

      <p className="booking-subtitle">
        Fill in your trip details — your booking is saved and sent directly on
        WhatsApp 📲
      </p>

      <form onSubmit={handleSubmit}>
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

        {statusMessage && (
          <div
            className={`booking-alert ${
              statusMessage.type === "success"
                ? "booking-alert-success"
                : "booking-alert-error"
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <button type="submit" disabled={submitting}>
          {submitting
            ? "Saving Booking..."
            : "📲 Save & Send Booking on WhatsApp"}
        </button>
      </form>
    </section>
  );
}

function BookingSectionWithConvex(props: BookingSectionProps) {
  const createBooking = useMutation(createBookingRef);
  return <BookingForm {...props} onSaveBooking={(args) => createBooking(args)} />;
}

export default function BookingSection(props: BookingSectionProps) {
  const isConvexConfigured = useConvexConfigured();
  if (!isConvexConfigured) {
    return <BookingForm {...props} />;
  }
  return <BookingSectionWithConvex {...props} />;
}
