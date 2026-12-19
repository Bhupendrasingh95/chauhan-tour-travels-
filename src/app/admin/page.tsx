"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { SignIn, UserButton, useAuth, useClerk, useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useConvexConfigured } from "@/components/ConvexClientProvider";
import {
  BookingRecord,
  BookingStatus,
  createGalleryItemRef,
  createVehicleRef,
  deleteBookingRef,
  deleteGalleryItemRef,
  deleteInquiryRef,
  deleteVehicleRef,
  GalleryRecord,
  generateUploadUrlRef,
  getImageUrlRef,
  InquiryRecord,
  InquiryStatus,
  listAllGalleryRef,
  listAllVehiclesRef,
  listBookingsRef,
  listInquiriesRef,
  seedDefaultGalleryRef,
  seedDefaultVehiclesRef,
  updateBookingStatusRef,
  updateGalleryItemRef,
  updateInquiryStatusRef,
  updateVehicleRef,
  VehicleRecord,
} from "@/lib/convexRefs";

const STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUS_BADGE_STYLES: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  completed: "bg-blue-100 text-[#092b63]",
  cancelled: "bg-rose-100 text-rose-800",
};

const IMAGE_PRESETS = [
  { label: "Sedan", path: "/images/sedan.jpg" },
  { label: "SUV", path: "/images/suv.jpg" },
  { label: "Innova", path: "/images/innova.jpg" },
  { label: "Tempo", path: "/images/tempo_traveller.jpg" },
  { label: "Bus", path: "/images/bus.jpg" },
  { label: "Hero", path: "/images/hero.jpg" },
];

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#092b63] focus:ring-2 focus:ring-[#092b63]/15";

function formatCreatedAt(ts: number): string {
  return new Date(ts).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function ImageUploadField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (nextUrl: string) => void;
  placeholder: string;
}) {
  const generateUploadUrl = useMutation(generateUploadUrlRef);
  const getImageUrl = useMutation(getImageUrlRef);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const postUrl = await generateUploadUrl({});
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!result.ok) {
        throw new Error("Failed to upload image.");
      }
      const { storageId } = (await result.json()) as { storageId: string };
      const resolvedUrl = await getImageUrl({ storageId });
      onChange(resolvedUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="col-span-full flex flex-col gap-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          className={INPUT_CLASS}
        />
        <label className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#25d366] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#1ebe5b]">
          {uploading ? "Uploading..." : "📁 Upload Image"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            hidden
          />
        </label>
      </div>

      {uploadError && (
        <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
          {uploadError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {IMAGE_PRESETS.map((preset) => (
            <button
              key={preset.path}
              type="button"
              onClick={() => onChange(preset.path)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                value === preset.path
                  ? "border-[#092b63] bg-[#092b63] text-white"
                  : "border-slate-300 bg-slate-50 text-[#092b63] hover:bg-slate-100"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        {value && (
          <img
            src={value}
            alt="Preview"
            className="h-12 w-20 rounded-lg border border-slate-200 object-cover"
          />
        )}
      </div>
    </div>
  );
}

function CarsManager() {
  const vehicles = useQuery(listAllVehiclesRef, {});
  const createVehicle = useMutation(createVehicleRef);
  const updateVehicle = useMutation(updateVehicleRef);
  const deleteVehicle = useMutation(deleteVehicleRef);
  const seedDefaults = useMutation(seedDefaultVehiclesRef);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [models, setModels] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [price, setPrice] = useState("💰 Call for Price");
  const [image, setImage] = useState("/images/sedan.jpg");
  const [isAvailable, setIsAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setName("");
    setModels("");
    setSubtitle("");
    setPrice("💰 Call for Price");
    setImage("/images/sedan.jpg");
    setIsAvailable(true);
  }

  function startEdit(car: VehicleRecord) {
    setEditingId(car._id);
    setName(car.name);
    setModels(car.models);
    setSubtitle(car.subtitle);
    setPrice(car.price);
    setImage(car.image);
    setIsAvailable(car.isAvailable);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      if (editingId) {
        await updateVehicle({
          vehicleId: editingId,
          name,
          models,
          subtitle,
          price,
          image,
          alt: `${name.trim()} Rental Ahmedabad`,
          isAvailable,
        });
        setFeedback("Car updated successfully!");
      } else {
        await createVehicle({
          name,
          models,
          subtitle,
          price,
          image,
          alt: `${name.trim()} Rental Ahmedabad`,
          isAvailable,
        });
        setFeedback("New car added successfully!");
      }
      resetForm();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Failed to save car.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleAvailable(car: VehicleRecord) {
    await updateVehicle({
      vehicleId: car._id,
      isAvailable: !car.isAvailable,
    });
  }

  async function handleDelete(car: VehicleRecord) {
    if (!window.confirm(`Delete "${car.name}" from Cars Available?`)) return;
    await deleteVehicle({ vehicleId: car._id });
    if (editingId === car._id) resetForm();
  }

  async function handleSeedDefaults() {
    setSaving(true);
    try {
      const res = await seedDefaults({});
      setFeedback(
        res.inserted > 0
          ? `Loaded ${res.inserted} default cars!`
          : "Cars already exist."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6"
      >
        <h2 className="mb-4 text-lg font-bold text-[#092b63] sm:text-xl">
          {editingId ? "Edit Car" : "Add New Car"}
        </h2>

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Car Name (e.g. Sedan, Fortuner)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={INPUT_CLASS}
          />
          <input
            type="text"
            placeholder="Models (e.g. Dzire • Aura • Etios)"
            value={models}
            onChange={(e) => setModels(e.target.value)}
            required
            className={INPUT_CLASS}
          />
          <input
            type="text"
            placeholder="Subtitle (e.g. Comfortable for Local)"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            required
            className={INPUT_CLASS}
          />
          <input
            type="text"
            placeholder="Price (e.g. 💰 Call for Price)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className={INPUT_CLASS}
          />

          <ImageUploadField
            value={image}
            onChange={setImage}
            placeholder="Image Path or URL (e.g. /images/sedan.jpg)"
          />

          <label className="col-span-full flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 rounded accent-[#092b63]"
            />
            <span>Show on Website (Available)</span>
          </label>
        </div>

        {feedback && (
          <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">
            {feedback}
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-lg bg-[#092b63] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3882] disabled:opacity-60"
          >
            {saving ? "Saving..." : editingId ? "Update Car" : "+ Add Car"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-[#092b63] transition hover:bg-slate-200"
            >
              Cancel Edit
            </button>
          )}
          {vehicles && vehicles.length === 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSeedDefaults}
              className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-[#092b63] transition hover:bg-slate-200"
            >
              Load Default 5 Cars
            </button>
          )}
        </div>
      </form>

      {vehicles === undefined ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
          Loading cars from Convex...
        </div>
      ) : vehicles.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
          No cars in database yet. Add a car above or click &ldquo;Load Default
          5 Cars&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((car) => (
            <div
              key={car._id}
              className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80"
            >
              <img
                src={car.image}
                alt={car.alt}
                loading="lazy"
                className="h-44 w-full object-cover"
              />
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#092b63]">
                    {car.name}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      car.isAvailable
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {car.isAvailable ? "Available" : "Hidden"}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  {car.models}
                </p>
                <p className="text-xs text-slate-500">{car.subtitle}</p>
                <p className="mt-1 text-sm font-bold text-[#146c38]">
                  {car.price}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => startEdit(car)}
                    className="cursor-pointer rounded-lg bg-[#092b63] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b3882]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAvailable(car)}
                    className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#092b63] hover:bg-slate-200"
                  >
                    {car.isAvailable ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(car)}
                    className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GalleryManager() {
  const galleryItems = useQuery(listAllGalleryRef, {});
  const createGalleryItem = useMutation(createGalleryItemRef);
  const updateGalleryItem = useMutation(updateGalleryItemRef);
  const deleteGalleryItem = useMutation(deleteGalleryItemRef);
  const seedDefaultGallery = useMutation(seedDefaultGalleryRef);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [image, setImage] = useState("/images/sedan.jpg");
  const [alt, setAlt] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setCaption("");
    setImage("/images/sedan.jpg");
    setAlt("");
    setIsVisible(true);
  }

  function startEdit(item: GalleryRecord) {
    setEditingId(item._id);
    setCaption(item.caption);
    setImage(item.image);
    setAlt(item.alt);
    setIsVisible(item.isVisible);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      if (editingId) {
        await updateGalleryItem({
          galleryId: editingId,
          caption,
          image,
          alt: alt.trim() || caption.trim(),
          isVisible,
        });
        setFeedback("Gallery photo updated!");
      } else {
        await createGalleryItem({
          caption,
          image,
          alt: alt.trim() || caption.trim(),
          isVisible,
        });
        setFeedback("New gallery photo added!");
      }
      resetForm();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to save gallery photo."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleVisible(item: GalleryRecord) {
    await updateGalleryItem({
      galleryId: item._id,
      isVisible: !item.isVisible,
    });
  }

  async function handleDelete(item: GalleryRecord) {
    if (!window.confirm(`Delete "${item.caption}" from Gallery?`)) return;
    await deleteGalleryItem({ galleryId: item._id });
    if (editingId === item._id) resetForm();
  }

  async function handleSeedDefaults() {
    setSaving(true);
    try {
      const res = await seedDefaultGallery({});
      setFeedback(
        res.inserted > 0
          ? `Loaded ${res.inserted} default gallery photos!`
          : "Gallery photos already exist."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6"
      >
        <h2 className="mb-4 text-lg font-bold text-[#092b63] sm:text-xl">
          {editingId ? "Edit Gallery Photo" : "Add Gallery Photo"}
        </h2>

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Caption (e.g. 🚗 Comfortable Sedan)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            required
            className={INPUT_CLASS}
          />
          <input
            type="text"
            placeholder="Alt Text (optional)"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            className={INPUT_CLASS}
          />

          <ImageUploadField
            value={image}
            onChange={setImage}
            placeholder="Image Path or URL (e.g. /images/hero.jpg)"
          />

          <label className="col-span-full flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 rounded accent-[#092b63]"
            />
            <span>Show on Website (Visible)</span>
          </label>
        </div>

        {feedback && (
          <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">
            {feedback}
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-lg bg-[#092b63] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3882] disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Photo"
              : "+ Add Gallery Photo"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-[#092b63] transition hover:bg-slate-200"
            >
              Cancel Edit
            </button>
          )}
          {galleryItems && galleryItems.length === 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSeedDefaults}
              className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-[#092b63] transition hover:bg-slate-200"
            >
              Load Default 6 Photos
            </button>
          )}
        </div>
      </form>

      {galleryItems === undefined ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
          Loading gallery from Convex...
        </div>
      ) : galleryItems.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
          No gallery photos in database yet. Add one above or click &ldquo;Load
          Default 6 Photos&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {galleryItems.map((item) => (
            <div
              key={item._id}
              className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80"
            >
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                className="h-44 w-full object-cover"
              />
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#092b63]">
                    {item.caption}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      item.isVisible
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {item.isVisible ? "Visible" : "Hidden"}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500">{item.image}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="cursor-pointer rounded-lg bg-[#092b63] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b3882]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleVisible(item)}
                    className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#092b63] hover:bg-slate-200"
                  >
                    {item.isVisible ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InquiriesManager() {
  const inquiries = useQuery(listInquiriesRef, {});
  const updateInquiryStatus = useMutation(updateInquiryStatusRef);
  const deleteInquiry = useMutation(deleteInquiryRef);

  async function handleToggle(item: InquiryRecord) {
    const next: InquiryStatus =
      item.status === "new" ? "contacted" : "new";
    await updateInquiryStatus({ inquiryId: item._id, status: next });
  }

  async function handleDelete(item: InquiryRecord) {
    if (!window.confirm(`Delete inquiry from "${item.name}"?`)) return;
    await deleteInquiry({ inquiryId: item._id });
  }

  if (inquiries === undefined) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
        Loading inquiries from Convex...
      </div>
    );
  }

  if (inquiries.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
        No customer inquiries yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {inquiries.map((item) => {
        const cleanPhone = item.phone.replace(/\D/g, "");
        const waPhone =
          cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

        return (
          <div
            key={item._id}
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Received on {formatCreatedAt(item.createdAt)}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                  item.status === "new"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {item.status}
              </span>
            </div>

            <div className="mb-3 flex flex-wrap gap-4 text-sm text-slate-700">
              <div>
                <strong>Phone:</strong>{" "}
                <a
                  href={`tel:${item.phone}`}
                  className="font-semibold text-[#092b63] hover:underline"
                >
                  {item.phone}
                </a>
                {waPhone && (
                  <>
                    {" "}
                    •{" "}
                    <a
                      href={`https://wa.me/${waPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#146c38] hover:underline"
                    >
                      WhatsApp
                    </a>
                  </>
                )}
              </div>
              {item.email && (
                <div>
                  <strong>Email:</strong>{" "}
                  <a
                    href={`mailto:${item.email}`}
                    className="font-semibold text-[#092b63] hover:underline"
                  >
                    {item.email}
                  </a>
                </div>
              )}
            </div>

            <div className="mb-4 rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
              {item.message}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => handleToggle(item)}
                className="cursor-pointer rounded-lg bg-[#092b63] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0b3882]"
              >
                {item.status === "new" ? "✓ Mark Contacted" : "Mark as New"}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="cursor-pointer rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AdminDashboard() {
  const { signOut } = useClerk();
  const { user } = useUser();
  const adminEmail = user?.primaryEmailAddress?.emailAddress ?? "";
  const [activeTab, setActiveTab] = useState<
    "bookings" | "cars" | "gallery" | "inquiries"
  >("bookings");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">(
    "all"
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const allBookings = useQuery(listBookingsRef, {});
  const allVehicles = useQuery(listAllVehiclesRef, {});
  const allGallery = useQuery(listAllGalleryRef, {});
  const allInquiries = useQuery(listInquiriesRef, {});
  const updateStatus = useMutation(updateBookingStatusRef);
  const deleteBooking = useMutation(deleteBookingRef);

  const bookings: BookingRecord[] =
    allBookings?.filter((b) =>
      statusFilter === "all" ? true : b.status === statusFilter
    ) ?? [];

  const counts = {
    all: allBookings?.length ?? 0,
    pending: allBookings?.filter((b) => b.status === "pending").length ?? 0,
    confirmed: allBookings?.filter((b) => b.status === "confirmed").length ?? 0,
    completed: allBookings?.filter((b) => b.status === "completed").length ?? 0,
    cancelled: allBookings?.filter((b) => b.status === "cancelled").length ?? 0,
  };

  async function handleStatusChange(bookingId: string, status: BookingStatus) {
    setBusyId(bookingId);
    try {
      await updateStatus({ bookingId, status });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(bookingId: string) {
    if (!window.confirm("Delete this booking permanently?")) return;
    setBusyId(bookingId);
    try {
      await deleteBooking({ bookingId });
    } finally {
      setBusyId(null);
    }
  }

  function selectTab(tab: "bookings" | "cars" | "gallery" | "inquiries") {
    setActiveTab(tab);
    setSidebarOpen(false);
  }

  const sectionTitle =
    activeTab === "bookings"
      ? "Trip Bookings"
      : activeTab === "cars"
      ? "Cars Available (CRUD)"
      : activeTab === "gallery"
      ? "Travel Gallery (CRUD)"
      : "Customer Inquiries";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f5f7fb]">
      <header className="z-40 flex shrink-0 items-center justify-between gap-3 bg-[#092b63] px-4 py-3 text-white shadow-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/15 text-lg text-white md:hidden"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>
          <img
            src="/images/logo.png"
            alt="Chauhan Tour & Travels"
            className="h-10 w-10 shrink-0 rounded-full border-2 border-white object-cover"
          />
          <div className="min-w-0">
            <div className="truncate text-sm font-bold sm:text-base">
              Chauhan Tour &amp; Travels
            </div>
            <div className="text-xs text-white/80">Admin Dashboard</div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-200 sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#25d366]" />
            Active
          </span>
          {adminEmail && (
            <span className="hidden max-w-[220px] truncate text-xs font-medium text-white/90 md:inline">
              {adminEmail}
            </span>
          )}
          <UserButton />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside
          className={`fixed inset-y-0 top-[64px] left-0 z-30 flex w-64 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white p-3.5 transition-transform duration-200 md:static md:h-full md:translate-x-0 ${
            sidebarOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"
          }`}
        >
          {adminEmail && (
            <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 md:hidden">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-[#25d366]" />
                Active Admin
              </div>
              <div className="mt-0.5 truncate text-xs text-slate-600">
                {adminEmail}
              </div>
            </div>
          )}
          <nav className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => selectTab("bookings")}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                activeTab === "bookings"
                  ? "bg-[#092b63] text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-[#092b63]"
              }`}
            >
              <span>📋 Bookings</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === "bookings"
                    ? "bg-white/20 text-white"
                    : "bg-[#092b63]/10 text-[#092b63]"
                }`}
              >
                {counts.all}
              </span>
            </button>
            <button
              type="button"
              onClick={() => selectTab("cars")}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                activeTab === "cars"
                  ? "bg-[#092b63] text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-[#092b63]"
              }`}
            >
              <span>🚗 Cars Available</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === "cars"
                    ? "bg-white/20 text-white"
                    : "bg-[#092b63]/10 text-[#092b63]"
                }`}
              >
                {allVehicles?.length ?? 0}
              </span>
            </button>
            <button
              type="button"
              onClick={() => selectTab("gallery")}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                activeTab === "gallery"
                  ? "bg-[#092b63] text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-[#092b63]"
              }`}
            >
              <span>📸 Gallery</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === "gallery"
                    ? "bg-white/20 text-white"
                    : "bg-[#092b63]/10 text-[#092b63]"
                }`}
              >
                {allGallery?.length ?? 0}
              </span>
            </button>
            <button
              type="button"
              onClick={() => selectTab("inquiries")}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                activeTab === "inquiries"
                  ? "bg-[#092b63] text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-[#092b63]"
              }`}
            >
              <span>📩 Inquiries</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === "inquiries"
                    ? "bg-white/20 text-white"
                    : "bg-[#092b63]/10 text-[#092b63]"
                }`}
              >
                {allInquiries?.length ?? 0}
              </span>
            </button>
          </nav>

          <div className="mt-auto border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={() => signOut({ redirectUrl: "/admin" })}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
            >
              <span>🚪 Sign Out</span>
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 top-[64px] z-20 bg-black/35 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6">
              <h1 className="text-2xl font-extrabold text-[#092b63] sm:text-3xl">
                {sectionTitle}
              </h1>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Real-time data synced with Convex &amp; secured by Clerk
              </p>
            </div>

            {activeTab === "cars" ? (
              <CarsManager />
            ) : activeTab === "gallery" ? (
              <GalleryManager />
            ) : activeTab === "inquiries" ? (
              <InquiriesManager />
            ) : (
              <>
                <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                    <span className="text-xs font-medium text-slate-500">
                      Total Bookings
                    </span>
                    <strong className="mt-1 block text-2xl font-extrabold text-[#092b63]">
                      {counts.all}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                    <span className="text-xs font-medium text-slate-500">
                      Pending
                    </span>
                    <strong className="mt-1 block text-2xl font-extrabold text-[#092b63]">
                      {counts.pending}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                    <span className="text-xs font-medium text-slate-500">
                      Confirmed
                    </span>
                    <strong className="mt-1 block text-2xl font-extrabold text-[#092b63]">
                      {counts.confirmed}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                    <span className="text-xs font-medium text-slate-500">
                      Completed
                    </span>
                    <strong className="mt-1 block text-2xl font-extrabold text-[#092b63]">
                      {counts.completed}
                    </strong>
                  </div>
                </div>

                <div className="mb-6 flex flex-wrap gap-2">
                  {(
                    [
                      "all",
                      "pending",
                      "confirmed",
                      "completed",
                      "cancelled",
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                        statusFilter === tab
                          ? "border-[#092b63] bg-[#092b63] text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)} (
                      {counts[tab]})
                    </button>
                  ))}
                </div>

                {allBookings === undefined ? (
                  <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
                    Loading bookings...
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
                    No bookings found for this filter.
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {bookings.map((booking) => {
                      const refCode = booking._id.slice(-6).toUpperCase();
                      const isBusy = busyId === booking._id;
                      const cleanPhone = booking.phone.replace(/\D/g, "");
                      const waPhone =
                        cleanPhone.length === 10
                          ? `91${cleanPhone}`
                          : cleanPhone;

                      return (
                        <div
                          key={booking._id}
                          className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80"
                        >
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <div>
                              <span className="mb-1.5 inline-block rounded-md bg-[#e8f0ff] px-2 py-0.5 text-xs font-bold text-[#092b63]">
                                #{refCode}
                              </span>
                              <h3 className="text-lg font-bold text-slate-900">
                                {booking.name}
                              </h3>
                              <p className="text-xs text-slate-500">
                                Booked on {formatCreatedAt(booking.createdAt)}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_BADGE_STYLES[booking.status]}`}
                            >
                              {booking.status}
                            </span>
                          </div>

                          <div className="mb-4 grid grid-cols-1 gap-2.5 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                              <strong>Phone:</strong>{" "}
                              <a
                                href={`tel:${booking.phone}`}
                                className="font-semibold text-[#092b63] hover:underline"
                              >
                                {booking.phone}
                              </a>
                              {waPhone && (
                                <>
                                  {" "}
                                  •{" "}
                                  <a
                                    href={`https://wa.me/${waPhone}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-[#146c38] hover:underline"
                                  >
                                    WhatsApp
                                  </a>
                                </>
                              )}
                            </div>
                            <div>
                              <strong>Trip Date:</strong> {booking.date}
                              {booking.pickupTime
                                ? ` at ${booking.pickupTime}`
                                : ""}
                              {booking.returnDate
                                ? ` (Return: ${booking.returnDate})`
                                : ""}
                            </div>
                            <div>
                              <strong>Route:</strong> {booking.pickup} →{" "}
                              {booking.destination}
                            </div>
                            <div>
                              <strong>Vehicle:</strong> {booking.vehicle}
                              {booking.tripType ? ` • ${booking.tripType}` : ""}
                              {booking.passengers
                                ? ` • ${booking.passengers} Pax`
                                : ""}
                            </div>
                            {booking.message && (
                              <div className="col-span-full rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                                <strong>Requirement:</strong> {booking.message}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                              <span>Status:</span>
                              <select
                                value={booking.status}
                                disabled={isBusy}
                                onChange={(e) =>
                                  handleStatusChange(
                                    booking._id,
                                    e.target.value as BookingStatus
                                  )
                                }
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                              >
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDelete(booking._id)}
                              className="cursor-pointer rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function AdminAuthGate() {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const { isLoading: convexLoading, isAuthenticated } = useConvexAuth();

  if (!isLoaded || convexLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#eef3f9] p-6">
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-white px-10 py-8 shadow-lg ring-1 ring-slate-200/70">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-[#092b63]/15 border-t-[#092b63]" />
            <img
              src="/images/logo.png"
              alt="Chauhan Tour & Travels"
              className="h-11 w-11 rounded-full object-cover"
            />
          </div>
          <div className="text-center">
            <div className="text-sm font-bold text-[#092b63]">
              Chauhan Tour &amp; Travels
            </div>
            <div className="mt-1 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#25d366]" />
              <span>Preparing Admin Panel...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#eef3f9] p-4 sm:p-6">
        <SignIn routing="hash" />
        <Link
          href="/"
          className="text-sm font-semibold text-[#092b63] hover:underline"
        >
          ← Back to Website
        </Link>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eef3f9] p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="mb-2 text-2xl font-extrabold text-[#092b63]">
            Convex Auth Setup Needed
          </h1>
          <p className="mb-5 text-sm text-slate-600">
            You are signed in with Clerk, but Convex could not verify your
            session token. Please activate the{" "}
            <strong>Convex integration</strong> (JWT template named{" "}
            <code>convex</code>) in your Clerk Dashboard, then refresh this
            page.
          </p>
          <button
            type="button"
            onClick={() => signOut({ redirectUrl: "/admin" })}
            className="w-full cursor-pointer rounded-xl bg-[#092b63] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0b3882]"
          >
            Sign Out
          </button>
          <Link
            href="/"
            className="mt-4 inline-block text-sm font-semibold text-[#092b63] hover:underline"
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}

export default function AdminPage() {
  const isConvexConfigured = useConvexConfigured();

  if (!isConvexConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eef3f9] p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="mb-2 text-2xl font-extrabold text-[#092b63]">
            Setup Required
          </h1>
          <p className="mb-4 text-sm text-slate-600">
            Configure <code>NEXT_PUBLIC_CONVEX_URL</code> and{" "}
            <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> in{" "}
            <code>.env.local</code> to enable the admin dashboard.
          </p>
          <Link
            href="/"
            className="inline-block text-sm font-semibold text-[#092b63] hover:underline"
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    );
  }

  return <AdminAuthGate />;
}
