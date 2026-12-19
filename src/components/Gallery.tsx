"use client";

import { useQuery } from "convex/react";
import { useConvexConfigured } from "@/components/ConvexClientProvider";
import { GALLERY_ITEMS, GalleryItem } from "@/data/siteData";
import { listPublicGalleryRef } from "@/lib/convexRefs";

function GalleryGrid({ items }: { items: GalleryItem[] }) {
  return (
    <section
      id="gallery"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 2xl:max-w-[1400px]"
    >
      <h2 className="text-center text-2xl font-extrabold text-[#092b63] sm:text-3xl lg:text-4xl">
        📸 Our Travel Gallery
      </h2>

      <p className="mt-2 mb-8 text-center text-sm text-slate-600 sm:mb-10 sm:text-base">
        A glimpse of our comfortable vehicles and memorable journeys
      </p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {items.map((item) => (
          <div
            key={`${item.image}-${item.caption}`}
            className="group relative h-56 overflow-hidden rounded-2xl shadow-md sm:h-64"
          >
            <img
              src={item.image}
              alt={item.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 py-3 text-sm font-bold text-white sm:text-base">
              {item.caption}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function GalleryWithConvex() {
  const convexItems = useQuery(listPublicGalleryRef, {});

  const items: GalleryItem[] =
    convexItems === undefined
      ? GALLERY_ITEMS
      : convexItems.map((g) => ({
          image: g.image,
          alt: g.alt,
          caption: g.caption,
        }));

  return <GalleryGrid items={items} />;
}

export default function Gallery() {
  const isConvexConfigured = useConvexConfigured();
  if (!isConvexConfigured) {
    return <GalleryGrid items={GALLERY_ITEMS} />;
  }
  return <GalleryWithConvex />;
}
