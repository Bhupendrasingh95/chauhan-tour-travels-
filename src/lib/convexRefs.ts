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
  vehicle: string;
  message?: string;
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
