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
    returnDate: v.optional(v.string()),
    pickupTime: v.optional(v.string()),
    tripType: v.optional(v.string()),
    passengers: v.optional(v.number()),
    vehicle: v.string(),
    message: v.optional(v.string()),
    status: bookingStatusValidator,
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_createdAt", ["createdAt"])
    .index("by_phone", ["phone"]),

  vehicles: defineTable({
    name: v.string(),
    models: v.string(),
    subtitle: v.string(),
    price: v.string(),
    image: v.string(),
    alt: v.string(),
    isAvailable: v.boolean(),
    sortOrder: v.number(),
    createdAt: v.number(),
  })
    .index("by_available_sort", ["isAvailable", "sortOrder"])
    .index("by_sortOrder", ["sortOrder"]),

  galleryItems: defineTable({
    image: v.string(),
    alt: v.string(),
    caption: v.string(),
    isVisible: v.boolean(),
    sortOrder: v.number(),
    createdAt: v.number(),
  })
    .index("by_visible_sort", ["isVisible", "sortOrder"])
    .index("by_sortOrder", ["sortOrder"]),

  inquiries: defineTable({
    name: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    message: v.string(),
    status: v.union(v.literal("new"), v.literal("contacted")),
    createdAt: v.number(),
  }).index("by_createdAt", ["createdAt"]),
});
