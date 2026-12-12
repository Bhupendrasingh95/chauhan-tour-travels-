import { mutation, MutationCtx, query, QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { bookingStatusValidator } from "./schema";

async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthorized: Please sign in.");
  }
  const adminEmail = process.env.ADMIN_EMAIL;
  if (
    adminEmail &&
    identity.email?.toLowerCase() !== adminEmail.toLowerCase()
  ) {
    throw new Error("Forbidden: Admin access only.");
  }
  return identity;
}

export const createBooking = mutation({
  args: {
    name: v.string(),
    phone: v.string(),
    pickup: v.string(),
    destination: v.string(),
    date: v.string(),
    vehicle: v.string(),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const phone = args.phone.trim();
    const pickup = args.pickup.trim();
    const destination = args.destination.trim();
    const date = args.date.trim();
    const vehicle = args.vehicle.trim();
    const message = args.message?.trim();

    if (!name || !phone || !pickup || !destination || !date || !vehicle) {
      throw new Error("All required booking fields must be filled.");
    }

    const bookingId = await ctx.db.insert("bookings", {
      name,
      phone,
      pickup,
      destination,
      date,
      vehicle,
      message: message || undefined,
      status: "pending",
      createdAt: Date.now(),
    });

    return bookingId;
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
