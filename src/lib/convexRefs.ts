import { makeFunctionReference } from "convex/server";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface BookingRecord {
  _id: string;
  _creationTime: number;
  name: string;
  phone: string;
  pickup: string;
  destination: string;
  date: string;
  returnDate?: string;
  pickupTime?: string;
  tripType?: string;
  passengers?: number;
  vehicle: string;
  message?: string;
  status: BookingStatus;
  createdAt: number;
}

export type CreateBookingArgs = {
  name: string;
  phone: string;
  pickup: string;
  destination: string;
  date: string;
  returnDate?: string;
  pickupTime?: string;
  tripType?: string;
  passengers?: number;
  vehicle: string;
  message?: string;
};

export interface TrackedBookingRecord {
  _id: string;
  date: string;
  returnDate?: string;
  pickupTime?: string;
  tripType?: string;
  pickup: string;
  destination: string;
  vehicle: string;
  status: BookingStatus;
  createdAt: number;
}

export const trackBookingsByPhoneRef = makeFunctionReference<
  "query",
  { phone: string; refCode?: string },
  TrackedBookingRecord[]
>("bookings:trackBookingsByPhone");

export const cancelOwnPendingBookingRef = makeFunctionReference<
  "mutation",
  { bookingId: string; phone: string },
  void
>("bookings:cancelOwnPendingBooking");

export interface VehicleRecord {
  _id: string;
  _creationTime: number;
  name: string;
  models: string;
  subtitle: string;
  price: string;
  image: string;
  alt: string;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: number;
}

export type CreateVehicleArgs = {
  name: string;
  models: string;
  subtitle: string;
  price: string;
  image: string;
  alt?: string;
  isAvailable?: boolean;
  sortOrder?: number;
};

export type UpdateVehicleArgs = {
  vehicleId: string;
  name?: string;
  models?: string;
  subtitle?: string;
  price?: string;
  image?: string;
  alt?: string;
  isAvailable?: boolean;
  sortOrder?: number;
};

export const createBookingRef = makeFunctionReference<
  "mutation",
  CreateBookingArgs,
  string
>("bookings:createBooking");

export const listBookingsRef = makeFunctionReference<
  "query",
  { status?: BookingStatus },
  BookingRecord[]
>("bookings:listBookings");

export const updateBookingStatusRef = makeFunctionReference<
  "mutation",
  { bookingId: string; status: BookingStatus },
  void
>("bookings:updateBookingStatus");

export const deleteBookingRef = makeFunctionReference<
  "mutation",
  { bookingId: string },
  void
>("bookings:deleteBooking");

export const listPublicVehiclesRef = makeFunctionReference<
  "query",
  Record<string, never>,
  VehicleRecord[]
>("vehicles:listPublicVehicles");

export const listAllVehiclesRef = makeFunctionReference<
  "query",
  Record<string, never>,
  VehicleRecord[]
>("vehicles:listAllVehicles");

export const createVehicleRef = makeFunctionReference<
  "mutation",
  CreateVehicleArgs,
  string
>("vehicles:createVehicle");

export const updateVehicleRef = makeFunctionReference<
  "mutation",
  UpdateVehicleArgs,
  void
>("vehicles:updateVehicle");

export const deleteVehicleRef = makeFunctionReference<
  "mutation",
  { vehicleId: string },
  void
>("vehicles:deleteVehicle");

export const seedDefaultVehiclesRef = makeFunctionReference<
  "mutation",
  Record<string, never>,
  { inserted: number }
>("vehicles:seedDefaultVehicles");


export interface GalleryRecord {
  _id: string;
  _creationTime: number;
  image: string;
  alt: string;
  caption: string;
  isVisible: boolean;
  sortOrder: number;
  createdAt: number;
}

export type CreateGalleryArgs = {
  image: string;
  caption: string;
  alt?: string;
  isVisible?: boolean;
  sortOrder?: number;
};

export type UpdateGalleryArgs = {
  galleryId: string;
  image?: string;
  caption?: string;
  alt?: string;
  isVisible?: boolean;
  sortOrder?: number;
};

export const listPublicGalleryRef = makeFunctionReference<
  "query",
  Record<string, never>,
  GalleryRecord[]
>("gallery:listPublicGallery");

export const listAllGalleryRef = makeFunctionReference<
  "query",
  Record<string, never>,
  GalleryRecord[]
>("gallery:listAllGallery");

export const createGalleryItemRef = makeFunctionReference<
  "mutation",
  CreateGalleryArgs,
  string
>("gallery:createGalleryItem");

export const updateGalleryItemRef = makeFunctionReference<
  "mutation",
  UpdateGalleryArgs,
  void
>("gallery:updateGalleryItem");

export const deleteGalleryItemRef = makeFunctionReference<
  "mutation",
  { galleryId: string },
  void
>("gallery:deleteGalleryItem");

export const seedDefaultGalleryRef = makeFunctionReference<
  "mutation",
  Record<string, never>,
  { inserted: number }
>("gallery:seedDefaultGallery");


export const generateUploadUrlRef = makeFunctionReference<
  "mutation",
  Record<string, never>,
  string
>("files:generateUploadUrl");

export const getImageUrlRef = makeFunctionReference<
  "mutation",
  { storageId: string },
  string
>("files:getImageUrl");


export type InquiryStatus = "new" | "contacted";

export interface InquiryRecord {
  _id: string;
  _creationTime: number;
  name: string;
  phone: string;
  email?: string;
  message: string;
  status: InquiryStatus;
  createdAt: number;
}

export type CreateInquiryArgs = {
  name: string;
  phone: string;
  email?: string;
  message: string;
};

export const createInquiryRef = makeFunctionReference<
  "mutation",
  CreateInquiryArgs,
  string
>("inquiries:createInquiry");

export const listInquiriesRef = makeFunctionReference<
  "query",
  Record<string, never>,
  InquiryRecord[]
>("inquiries:listInquiries");

export const updateInquiryStatusRef = makeFunctionReference<
  "mutation",
  { inquiryId: string; status: InquiryStatus },
  void
>("inquiries:updateInquiryStatus");

export const deleteInquiryRef = makeFunctionReference<
  "mutation",
  { inquiryId: string },
  void
>("inquiries:deleteInquiry");
