"use client";

import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { VEHICLE_OPTIONS, WHATSAPP_NUMBER } from "@/data/siteData";
import { useConvexConfigured } from "@/components/ConvexClientProvider";
import {
  BookingStatus,
  cancelOwnPendingBookingRef,
  createBookingRef,
  CreateBookingArgs,
  listPublicVehiclesRef,
  trackBookingsByPhoneRef,
} from "@/lib/convexRefs";

interface BookingSectionProps {
  selectedVehicle: string;
  onVehicleChange: (vehicle: string) => void;
}

interface BookingFormProps extends BookingSectionProps {
  onSaveBooking?: (args: CreateBookingArgs) => Promise<string>;
  vehicleOptions?: { value: string; label: string }[];
  canTrack: boolean;
}

const TRIP_TYPES = [
  "One-Way",
  "Round Trip",
  "Local Rental",
  "Airport Transfer",
] as const;

const STATUS_BADGE_STYLES: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  completed: "bg-blue-100 text-[#092b63]",
  cancelled: "bg-rose-100 text-rose-800",
};

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#25d366] focus:ring-3 focus:ring-[#25d366]/15 sm:text-base";

function normalizePhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const TRACK_STEPS = [
  { key: "pending", label: "Request Received" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
] as const;

function BookingProgress({ status }: { status: BookingStatus }) {
  if (status === "cancelled") {
    return (
      <div className="my-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
        ❌ This booking was cancelled.
      </div>
    );
  }

  const activeIdx =
    status === "completed" ? 2 : status === "confirmed" ? 1 : 0;

  return (
    <div className="my-3 grid grid-cols-3 gap-2">
      {TRACK_STEPS.map((step, idx) => {
        const done = idx <= activeIdx;
        return (
          <div key={step.key} className="flex flex-col gap-1">
            <div
              className={`h-1.5 w-full rounded-full ${
                done ? "bg-[#25d366]" : "bg-slate-200"
              }`}
            />
            <span
              className={`text-[11px] font-semibold sm:text-xs ${
                done ? "text-[#092b63]" : "text-slate-400"
              }`}
            >
              {idx + 1}. {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function BookingTracker() {
  const [phoneInput, setPhoneInput] = useState("");
  const [refInput, setRefInput] = useState("");
  const [searchedQuery, setSearchedQuery] = useState<{
    phone: string;
    refCode?: string;
  } | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const cancelBooking = useMutation(cancelOwnPendingBookingRef);

  const results = useQuery(
    trackBookingsByPhoneRef,
    searchedQuery
      ? { phone: searchedQuery.phone, refCode: searchedQuery.refCode }
      : "skip"
  );

  function handleTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = normalizePhoneDigits(phoneInput);
    if (!/^[6-9]\d{9}$/.test(clean)) {
      setSearchedQuery(null);
      return;
    }
    const cleanRef = refInput.trim();
    setSearchedQuery({
      phone: clean,
      refCode: cleanRef || undefined,
    });
  }

  async function handleCancel(bookingId: string) {
    if (!searchedQuery) return;
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }
    setCancellingId(bookingId);
    try {
      await cancelBooking({ bookingId, phone: searchedQuery.phone });
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-white p-5 shadow-lg ring-1 ring-slate-200/70 sm:p-8">
      <form
        onSubmit={handleTrack}
        className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_160px_auto] sm:items-center"
      >
        <input
          type="tel"
          placeholder="10-digit Mobile Number"
          value={phoneInput}
          onChange={(e) => setPhoneInput(e.target.value)}
          required
          className={INPUT_CLASS}
        />
        <input
          type="text"
          placeholder="Ref ID (Optional)"
          value={refInput}
          onChange={(e) => setRefInput(e.target.value)}
          className={INPUT_CLASS}
        />
        <button
          type="submit"
          className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#092b63] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0b3882] sm:text-base"
        >
          🔍 Check Status
        </button>
      </form>

      {phoneInput &&
        !/^[6-9]\d{9}$/.test(normalizePhoneDigits(phoneInput)) &&
        !searchedQuery && (
          <p className="mt-2.5 text-xs text-slate-500 sm:text-sm">
            Enter a valid 10-digit Indian mobile number to track your booking.
          </p>
        )}

      {searchedQuery && results === undefined && (
        <div className="mt-5 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-600">
          Checking your bookings...
        </div>
      )}

      {searchedQuery && results && results.length === 0 && (
        <div className="mt-5 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-600">
          No bookings found for <strong>{searchedQuery.phone}</strong>
          {searchedQuery.refCode ? ` (Ref: ${searchedQuery.refCode})` : ""}.
        </div>
      )}

      {results && results.length > 0 && (
        <div className="mt-5 flex flex-col gap-3.5">
          {results.map((b) => {
            const refCode = b._id.slice(-6).toUpperCase();
            const followUpText = `Hi Chauhan Tour & Travels, I would like an update on my booking #${refCode} (${b.pickup} to ${b.destination} on ${b.date}).`;
            const waFollowUpUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(followUpText)}`;

            return (
              <div
                key={b._id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#e8f0ff] px-2.5 py-1 text-xs font-bold text-[#092b63]">
                    #{refCode}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_BADGE_STYLES[b.status]}`}
                  >
                    {b.status}
                  </span>
                </div>

                <BookingProgress status={b.status} />

                <p className="text-sm text-slate-700">
                  <strong>Route:</strong> {b.pickup} → {b.destination}
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  <strong>Vehicle:</strong> {b.vehicle}
                  {b.tripType ? ` (${b.tripType})` : ""}
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  <strong>Date:</strong> {b.date}
                  {b.pickupTime ? ` at ${b.pickupTime}` : ""}
                  {b.returnDate ? ` • Return: ${b.returnDate}` : ""}
                </p>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/80 pt-3">
                  <a
                    href={waFollowUpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-lg bg-[#25d366] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#1ebe5b]"
                  >
                    💬 Ask Update on WhatsApp
                  </a>
                  {b.status === "pending" && (
                    <button
                      type="button"
                      disabled={cancellingId === b._id}
                      onClick={() => handleCancel(b._id)}
                      className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
                    >
                      {cancellingId === b._id
                        ? "Cancelling..."
                        : "❌ Cancel Booking"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BookingForm({
  selectedVehicle,
  onVehicleChange,
  onSaveBooking,
  vehicleOptions = VEHICLE_OPTIONS,
  canTrack,
}: BookingFormProps) {
  const today = useMemo(() => getTodayDateString(), []);

  const [mode, setMode] = useState<"book" | "track">("book");
  const [tripType, setTripType] = useState<string>("One-Way");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [passengers, setPassengers] = useState("4");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmedSummary, setConfirmedSummary] = useState<{
    refCode: string;
    whatsappUrl: string;
    route: string;
    vehicle: string;
    date: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatusMessage(null);

    const normalizedPhone = normalizePhoneDigits(phone);
    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      setStatusMessage({
        type: "error",
        text: "Please enter a valid 10-digit mobile number.",
      });
      return;
    }

    if (tripType === "Round Trip" && returnDate && returnDate < date) {
      setStatusMessage({
        type: "error",
        text: "Return date cannot be earlier than pickup date.",
      });
      return;
    }

    setSubmitting(true);
    let bookingRef = "";
    const parsedPassengers = Number(passengers) || undefined;

    if (onSaveBooking) {
      try {
        const bookingId = await onSaveBooking({
          name,
          phone: normalizedPhone,
          pickup,
          destination,
          date,
          returnDate:
            tripType === "Round Trip" && returnDate ? returnDate : undefined,
          pickupTime: pickupTime || undefined,
          tripType,
          passengers: parsedPassengers,
          vehicle: selectedVehicle,
          message: message.trim() || undefined,
        });
        bookingRef = bookingId.slice(-6).toUpperCase();
        setStatusMessage({
          type: "success",
          text: `Booking saved! Reference ID: #${bookingRef}. Opening WhatsApp...`,
        });
      } catch (err) {
        setStatusMessage({
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "Could not save to database, opening WhatsApp instead.",
        });
      }
    }

    const text =
      "🚗 Chauhan Tour & Travels Booking\n\n" +
      (bookingRef ? `Ref: #${bookingRef}\n` : "") +
      `Trip Type: ${tripType}\n` +
      `Name: ${name}\n` +
      `Phone: ${normalizedPhone}\n` +
      `Pickup: ${pickup}\n` +
      `Destination: ${destination}\n` +
      `Date: ${date}` +
      (pickupTime ? ` at ${pickupTime}` : "") +
      "\n" +
      (tripType === "Round Trip" && returnDate
        ? `Return Date: ${returnDate}\n`
        : "") +
      (parsedPassengers ? `Passengers: ${parsedPassengers}\n` : "") +
      `Vehicle: ${selectedVehicle}\n` +
      `Requirement: ${message}`;

    const whatsappUrl =
      "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    if (bookingRef) {
      setConfirmedSummary({
        refCode: bookingRef,
        whatsappUrl,
        route: `${pickup} → ${destination}`,
        vehicle: selectedVehicle,
        date: pickupTime ? `${date} at ${pickupTime}` : date,
      });
      setName("");
      setPhone("");
      setPickup("");
      setDestination("");
      setDate("");
      setReturnDate("");
      setPickupTime("");
      setPassengers("4");
      setMessage("");
      onVehicleChange("");
    }

    setSubmitting(false);
  }

  return (
    <section
      id="booking"
      className="bg-[#eef3f9] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-4xl">
        <h2 className="text-center text-2xl font-extrabold text-[#092b63] sm:text-3xl lg:text-4xl">
          Book Your Trip
        </h2>

        <p className="mt-2 mb-6 text-center text-sm text-slate-600 sm:mb-8 sm:text-base">
          Fill in your trip details — your booking is saved and sent directly on
          WhatsApp 📲
        </p>

        {canTrack && (
          <div className="mb-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setMode("book")}
              className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-bold transition sm:text-base ${
                mode === "book"
                  ? "bg-[#092b63] text-white shadow-sm"
                  : "border border-slate-300 bg-white text-[#092b63] hover:bg-slate-50"
              }`}
            >
              🚗 Book a Trip
            </button>
            <button
              type="button"
              onClick={() => setMode("track")}
              className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-bold transition sm:text-base ${
                mode === "track"
                  ? "bg-[#092b63] text-white shadow-sm"
                  : "border border-slate-300 bg-white text-[#092b63] hover:bg-slate-50"
              }`}
            >
              🔍 Track My Booking
            </button>
          </div>
        )}

        {mode === "track" && canTrack ? (
          <BookingTracker />
        ) : confirmedSummary ? (
          <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 text-center shadow-lg ring-1 ring-slate-200/70 sm:p-8">
            <div className="mb-3 inline-block rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-bold text-emerald-800 sm:text-sm">
              ✅ Booking Received
            </div>
            <h3 className="mb-3 text-xl font-extrabold text-[#092b63] sm:text-2xl">
              Reference ID: #{confirmedSummary.refCode}
            </h3>
            <p className="text-sm text-slate-700 sm:text-base">
              <strong>Route:</strong> {confirmedSummary.route}
            </p>
            <p className="mt-1 text-sm text-slate-700 sm:text-base">
              <strong>Vehicle:</strong> {confirmedSummary.vehicle}
            </p>
            <p className="mt-1 text-sm text-slate-700 sm:text-base">
              <strong>Schedule:</strong> {confirmedSummary.date}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={confirmedSummary.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#25d366] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1ebe5b]"
              >
                📲 Open WhatsApp Again
              </a>
              <button
                type="button"
                onClick={() => {
                  setConfirmedSummary(null);
                  setStatusMessage(null);
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#092b63] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0b3882]"
              >
                + Book Another Trip
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto max-w-3xl rounded-2xl bg-white p-5 shadow-lg ring-1 ring-slate-200/70 sm:p-8"
          >
            <div className="mb-4 flex flex-wrap gap-2">
              {TRIP_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTripType(type)}
                  className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    tripType === type
                      ? "bg-[#092b63] text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <input
                type="text"
                id="name"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className={INPUT_CLASS}
              />

              <input
                type="tel"
                id="phone"
                placeholder="10-Digit Mobile Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className={INPUT_CLASS}
              />

              <input
                type="text"
                id="pickup"
                placeholder="Pickup Location"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                required
                className={INPUT_CLASS}
              />

              <input
                type="text"
                id="destination"
                placeholder="Destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
                className={INPUT_CLASS}
              />

              <input
                type="date"
                id="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className={INPUT_CLASS}
              />

              <input
                type="time"
                id="pickupTime"
                aria-label="Pickup Time"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className={INPUT_CLASS}
              />

              {tripType === "Round Trip" && (
                <div className="sm:col-span-2">
                  <input
                    type="date"
                    id="returnDate"
                    min={date || today}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    required
                    className={INPUT_CLASS}
                  />
                </div>
              )}

              <select
                id="vehicle"
                value={selectedVehicle}
                onChange={(e) => onVehicleChange(e.target.value)}
                required
                className={INPUT_CLASS}
              >
                {vehicleOptions.map((opt) => (
                  <option key={opt.value || "empty"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <input
                type="number"
                id="passengers"
                min={1}
                max={50}
                placeholder="Passengers"
                value={passengers}
                onChange={(e) => setPassengers(e.target.value)}
                className={INPUT_CLASS}
              />

              <div className="sm:col-span-2">
                <textarea
                  id="message"
                  rows={3}
                  placeholder="Any special requirement (AC, luggage, child seat, etc.)"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {statusMessage && (
              <div
                className={`mt-4 rounded-xl border px-4 py-3 text-sm font-semibold ${
                  statusMessage.type === "success"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-rose-300 bg-rose-50 text-rose-800"
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#25d366] px-6 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#1ebe5b] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting
                ? "Saving Booking..."
                : "📲 Save & Send Booking on WhatsApp"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

function BookingSectionWithConvex(props: BookingSectionProps) {
  const createBooking = useMutation(createBookingRef);
  const convexVehicles = useQuery(listPublicVehiclesRef, {});

  const dynamicOptions =
    convexVehicles && convexVehicles.length > 0
      ? [
          { value: "", label: "Select Vehicle" },
          { value: "All Cars Available", label: "All Cars Available" },
          ...convexVehicles.map((v) => ({
            value: v.name,
            label: `${v.name} – ${v.models}`,
          })),
        ]
      : VEHICLE_OPTIONS;

  return (
    <BookingForm
      {...props}
      canTrack={true}
      vehicleOptions={dynamicOptions}
      onSaveBooking={(args) => createBooking(args)}
    />
  );
}

export default function BookingSection(props: BookingSectionProps) {
  const isConvexConfigured = useConvexConfigured();
  if (!isConvexConfigured) {
    return <BookingForm {...props} canTrack={false} />;
  }
  return <BookingSectionWithConvex {...props} />;
}
