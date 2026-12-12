import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const bookingStatusValidator = v.union(
  v.literal("pending"),
  v.literal("confirmed"),
  v.literal("completed"),
  v.literal("cancelled")
);

export default defineSchema({
  bookings: defineTable({
    name: v.string(),
    phone: v.string(),
    pickup: v.string(),
    destination: v.string(),
    date: v.string(),
    vehicle: v.string(),
    message: v.optional(v.string()),
    status: bookingStatusValidator,
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_createdAt", ["createdAt"]),
});
