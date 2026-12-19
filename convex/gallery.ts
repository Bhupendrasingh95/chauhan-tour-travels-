import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./authHelpers";

const DEFAULT_GALLERY_ITEMS = [
  {
    image: "/images/sedan.jpg",
    alt: "Sedan Car Rental Ahmedabad",
    caption: "🚗 Comfortable Sedan",
    isVisible: true,
    sortOrder: 1,
  },
  {
    image: "/images/suv.jpg",
    alt: "SUV Car Rental Ahmedabad",
    caption: "🚙 Premium SUV",
    isVisible: true,
    sortOrder: 2,
  },
  {
    image: "/images/innova.jpg",
    alt: "Innova Crysta Ahmedabad",
    caption: "🚘 Innova & Crysta",
    isVisible: true,
    sortOrder: 3,
  },
  {
    image: "/images/tempo_traveller.jpg",
    alt: "Tempo Traveller Ahmedabad",
    caption: "🚌 Tempo Traveller",
    isVisible: true,
    sortOrder: 4,
  },
  {
    image: "/images/bus.jpg",
    alt: "Bus Rental Ahmedabad",
    caption: "🚌 Group Travel",
    isVisible: true,
    sortOrder: 5,
  },
  {
    image: "/images/hero.jpg",
    alt: "Chauhan Tour and Travels",
    caption: "🌴 Explore With Us",
    isVisible: true,
    sortOrder: 6,
  },
];

export const listPublicGallery = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("galleryItems")
      .withIndex("by_visible_sort", (q) => q.eq("isVisible", true))
      .order("asc")
      .collect();
  },
});

export const listAllGallery = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("galleryItems")
      .withIndex("by_sortOrder")
      .order("asc")
      .collect();
  },
});

export const createGalleryItem = mutation({
  args: {
    image: v.string(),
    caption: v.string(),
    alt: v.optional(v.string()),
    isVisible: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const image = args.image.trim();
    const caption = args.caption.trim();
    const alt = args.alt?.trim() || caption;

    if (!image || !caption) {
      throw new Error("Image and caption are required.");
    }

    const existing = await ctx.db.query("galleryItems").collect();
    const nextSortOrder =
      args.sortOrder ??
      (existing.length > 0
        ? Math.max(...existing.map((item) => item.sortOrder)) + 1
        : 1);

    return await ctx.db.insert("galleryItems", {
      image,
      caption,
      alt,
      isVisible: args.isVisible ?? true,
      sortOrder: nextSortOrder,
      createdAt: Date.now(),
    });
  },
});

export const updateGalleryItem = mutation({
  args: {
    galleryId: v.id("galleryItems"),
    image: v.optional(v.string()),
    caption: v.optional(v.string()),
    alt: v.optional(v.string()),
    isVisible: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { galleryId, ...updates } = args;
    const patch: Record<string, string | boolean | number> = {};

    if (updates.image !== undefined) patch.image = updates.image.trim();
    if (updates.caption !== undefined) patch.caption = updates.caption.trim();
    if (updates.alt !== undefined) patch.alt = updates.alt.trim();
    if (updates.isVisible !== undefined) patch.isVisible = updates.isVisible;
    if (updates.sortOrder !== undefined) patch.sortOrder = updates.sortOrder;

    await ctx.db.patch(galleryId, patch);
  },
});

export const deleteGalleryItem = mutation({
  args: {
    galleryId: v.id("galleryItems"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.galleryId);
  },
});

export const seedDefaultGallery = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.query("galleryItems").take(1);
    if (existing.length > 0) {
      return { inserted: 0 };
    }

    const now = Date.now();
    for (const item of DEFAULT_GALLERY_ITEMS) {
      await ctx.db.insert("galleryItems", {
        ...item,
        createdAt: now,
      });
    }
    return { inserted: DEFAULT_GALLERY_ITEMS.length };
  },
});
