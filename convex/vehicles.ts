import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./authHelpers";

const DEFAULT_VEHICLES = [
  {
    name: "Sedan",
    image: "/images/sedan.jpg",
    alt: "Sedan Car Rental Ahmedabad",
    models: "Dzire • Aura • Etios",
    subtitle: "Comfortable for Local & Outstation",
    price: "💰 Call for Price",
    isAvailable: true,
    sortOrder: 1,
  },
  {
    name: "SUV",
    image: "/images/suv.jpg",
    alt: "SUV Car Rental Ahmedabad",
    models: "Creta • XUV • Scorpio",
    subtitle: "Perfect for Family & Long Trips",
    price: "💰 Call for Price",
    isAvailable: true,
    sortOrder: 2,
  },
  {
    name: "Innova",
    image: "/images/innova.jpg",
    alt: "Innova Crysta Rental Ahmedabad",
    models: "Innova • Innova Crysta",
    subtitle: "Premium Family Travel",
    price: "💰 Call for Price",
    isAvailable: true,
    sortOrder: 3,
  },
  {
    name: "Tempo Traveller",
    image: "/images/tempo_traveller.jpg",
    alt: "Tempo Traveller Ahmedabad",
    models: "9 • 12 • 17 • 20 Seater",
    subtitle: "Group & Tour Travel",
    price: "💰 Call for Price",
    isAvailable: true,
    sortOrder: 4,
  },
  {
    name: "Bus",
    image: "/images/bus.jpg",
    alt: "Bus Rental Ahmedabad",
    models: "Group Travel Available",
    subtitle: "Gujarat & Outstation",
    price: "💰 Call for Price",
    isAvailable: true,
    sortOrder: 5,
  },
];

export const listPublicVehicles = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("vehicles")
      .withIndex("by_available_sort", (q) => q.eq("isAvailable", true))
      .order("asc")
      .collect();
  },
});

export const listAllVehicles = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("vehicles")
      .withIndex("by_sortOrder")
      .order("asc")
      .collect();
  },
});

export const createVehicle = mutation({
  args: {
    name: v.string(),
    models: v.string(),
    subtitle: v.string(),
    price: v.string(),
    image: v.string(),
    alt: v.optional(v.string()),
    isAvailable: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const name = args.name.trim();
    const models = args.models.trim();
    const subtitle = args.subtitle.trim();
    const price = args.price.trim();
    const image = args.image.trim() || "/images/sedan.jpg";
    const alt = args.alt?.trim() || `${name} Rental Ahmedabad`;

    if (!name || !models || !subtitle || !price) {
      throw new Error("Name, models, subtitle, and price are required.");
    }

    const existing = await ctx.db.query("vehicles").collect();
    const nextSortOrder =
      args.sortOrder ??
      (existing.length > 0
        ? Math.max(...existing.map((item) => item.sortOrder)) + 1
        : 1);

    return await ctx.db.insert("vehicles", {
      name,
      models,
      subtitle,
      price,
      image,
      alt,
      isAvailable: args.isAvailable ?? true,
      sortOrder: nextSortOrder,
      createdAt: Date.now(),
    });
  },
});

export const updateVehicle = mutation({
  args: {
    vehicleId: v.id("vehicles"),
    name: v.optional(v.string()),
    models: v.optional(v.string()),
    subtitle: v.optional(v.string()),
    price: v.optional(v.string()),
    image: v.optional(v.string()),
    alt: v.optional(v.string()),
    isAvailable: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { vehicleId, ...updates } = args;
    const patch: Record<string, string | boolean | number> = {};

    if (updates.name !== undefined) patch.name = updates.name.trim();
    if (updates.models !== undefined) patch.models = updates.models.trim();
    if (updates.subtitle !== undefined) patch.subtitle = updates.subtitle.trim();
    if (updates.price !== undefined) patch.price = updates.price.trim();
    if (updates.image !== undefined) patch.image = updates.image.trim();
    if (updates.alt !== undefined) patch.alt = updates.alt.trim();
    if (updates.isAvailable !== undefined) patch.isAvailable = updates.isAvailable;
    if (updates.sortOrder !== undefined) patch.sortOrder = updates.sortOrder;

    await ctx.db.patch(vehicleId, patch);
  },
});

export const deleteVehicle = mutation({
  args: {
    vehicleId: v.id("vehicles"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.vehicleId);
  },
});

export const seedDefaultVehicles = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.query("vehicles").take(1);
    if (existing.length > 0) {
      return { inserted: 0 };
    }

    const now = Date.now();
    for (const item of DEFAULT_VEHICLES) {
      await ctx.db.insert("vehicles", {
        ...item,
        createdAt: now,
      });
    }
    return { inserted: DEFAULT_VEHICLES.length };
  },
});
