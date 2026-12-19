import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { requireAdmin } from "./authHelpers";
import { bookingStatusValidator } from "./schema";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export const createBooking = mutation({
  args: {
    name: v.string(),
    phone: v.string(),
    pickup: v.string(),
    destination: v.string(),
    date: v.string(),
    returnDate: v.optional(v.string()),
    pickupTime: v.optional(v.string()),
    tripType: v.optional(v.string()),
    passengers: v.optional(v.number()),
    vehicle: v.string(),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const phone = normalizePhone(args.phone.trim());
    const pickup = args.pickup.trim();
    const destination = args.destination.trim();
    const date = args.date.trim();
    const returnDate = args.returnDate?.trim();
    const pickupTime = args.pickupTime?.trim();
    const tripType = args.tripType?.trim();
    const vehicle = args.vehicle.trim();
    const message = args.message?.trim();

    if (!name || !phone || !pickup || !destination || !date || !vehicle) {
      throw new Error("All required booking fields must be filled.");
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      throw new Error("Please enter a valid 10-digit mobile number.");
    }

    const bookingId = await ctx.db.insert("bookings", {
      name,
      phone,
      pickup,
      destination,
      date,
      returnDate: returnDate || undefined,
      pickupTime: pickupTime || undefined,
      tripType: tripType || undefined,
      passengers: args.passengers,
      vehicle,
      message: message || undefined,
      status: "pending",
      createdAt: Date.now(),
    });

    const refCode = bookingId.slice(-6).toUpperCase();
    const html = `
      <h2>New Trip Booking #${refCode} — Chauhan Tour &amp; Travels</h2>
      <p><strong>Customer:</strong> ${escapeHtml(name)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Route:</strong> ${escapeHtml(pickup)} &rarr; ${escapeHtml(destination)}</p>
      <p><strong>Vehicle:</strong> ${escapeHtml(vehicle)}${tripType ? ` (${escapeHtml(tripType)})` : ""}</p>
      <p><strong>Pickup Date:</strong> ${escapeHtml(date)}${pickupTime ? ` at ${escapeHtml(pickupTime)}` : ""}</p>
      ${returnDate ? `<p><strong>Return Date:</strong> ${escapeHtml(returnDate)}</p>` : ""}
      ${args.passengers ? `<p><strong>Passengers:</strong> ${args.passengers}</p>` : ""}
      ${message ? `<p><strong>Requirement:</strong> ${escapeHtml(message)}</p>` : ""}
    `;

    await ctx.scheduler.runAfter(0, internal.emails.sendNotificationEmail, {
      subject: `New Booking #${refCode}: ${name} (${vehicle})`,
      html,
    });

    return bookingId;
  },
});

export const trackBookingsByPhone = query({
  args: {
    phone: v.string(),
    refCode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalized = normalizePhone(args.phone);
    if (!/^[6-9]\d{9}$/.test(normalized)) {
      return [];
    }

    const cleanRef = args.refCode
      ?.trim()
      .replace(/^#/, "")
      .toUpperCase();

    const matches = await ctx.db
      .query("bookings")
      .withIndex("by_phone", (q) => q.eq("phone", normalized))
      .collect();

    const filtered = cleanRef
      ? matches.filter((b) =>
          b._id.slice(-6).toUpperCase().includes(cleanRef)
        )
      : matches;

    return filtered
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 10)
      .map((b) => ({
        _id: b._id,
        date: b.date,
        returnDate: b.returnDate,
        pickupTime: b.pickupTime,
        tripType: b.tripType,
        pickup: b.pickup,
        destination: b.destination,
        vehicle: b.vehicle,
        status: b.status,
        createdAt: b.createdAt,
      }));
  },
});

export const cancelOwnPendingBooking = mutation({
  args: {
    bookingId: v.id("bookings"),
    phone: v.string(),
  },
  handler: async (ctx, args) => {
    const normalized = normalizePhone(args.phone);
    const booking = await ctx.db.get(args.bookingId);
    if (!booking || booking.phone !== normalized) {
      throw new Error("Booking not found for this phone number.");
    }
    if (booking.status !== "pending") {
      throw new Error("Only pending bookings can be cancelled.");
    }
    await ctx.db.patch(args.bookingId, { status: "cancelled" });
  },
});

export const listBookings = query({
  args: {
    status: v.optional(bookingStatusValidator),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    if (args.status) {
      const status = args.status;
      const results = await ctx.db
        .query("bookings")
        .withIndex("by_status", (q) => q.eq("status", status))
        .collect();
      return results.sort((a, b) => b.createdAt - a.createdAt);
    }

    return await ctx.db
      .query("bookings")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();
  },
});

export const updateBookingStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: bookingStatusValidator,
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.bookingId, { status: args.status });
  },
});

export const deleteBooking = mutation({
  args: {
    bookingId: v.id("bookings"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.bookingId);
  },
});
