"use client";

import { useState } from "react";
import Link from "next/link";
import { SignInButton, UserButton } from "@clerk/nextjs";
import {
  Authenticated,
  AuthLoading,
  Unauthenticated,
  useMutation,
  useQuery,
} from "convex/react";
import { useConvexConfigured } from "@/components/ConvexClientProvider";
import {
  BookingRecord,
  BookingStatus,
  deleteBookingRef,
  listBookingsRef,
  updateBookingStatusRef,
} from "@/lib/convexRefs";

const STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function formatCreatedAt(ts: number): string {
  return new Date(ts).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function AdminDashboard() {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">(
    "all"
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const allBookings = useQuery(listBookingsRef, {});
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

  return (
    <div className="admin-shell">
      <div className="admin-topbar">
        <div>
          <h1>Chauhan Tour &amp; Travels — Bookings Admin</h1>
          <p>Real-time bookings powered by Convex &amp; Clerk</p>
        </div>
        <div className="admin-topbar-actions">
          <Link href="/" className="admin-btn admin-btn-secondary">
            ← Back to Website
          </Link>
          <UserButton />
        </div>
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <span>Total Bookings</span>
          <strong>{counts.all}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Pending</span>
          <strong>{counts.pending}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Confirmed</span>
          <strong>{counts.confirmed}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Completed</span>
          <strong>{counts.completed}</strong>
        </div>
      </div>

      <div className="admin-filters">
        {(["all", "pending", "confirmed", "completed", "cancelled"] as const).map(
          (tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`admin-filter-btn ${
                statusFilter === tab ? "active" : ""
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)} ({counts[tab]})
            </button>
          )
        )}
      </div>

      {allBookings === undefined ? (
        <div className="admin-empty">Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="admin-empty">No bookings found for this filter.</div>
      ) : (
        <div className="admin-list">
          {bookings.map((booking) => {
            const refCode = booking._id.slice(-6).toUpperCase();
            const isBusy = busyId === booking._id;
            const cleanPhone = booking.phone.replace(/\D/g, "");
            const waPhone =
              cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

            return (
              <div key={booking._id} className="admin-booking-card">
                <div className="admin-booking-header">
                  <div>
                    <span className="admin-ref">#{refCode}</span>
                    <h3>{booking.name}</h3>
                    <p className="admin-meta">
                      Booked on {formatCreatedAt(booking.createdAt)}
                    </p>
                  </div>
                  <span className={`admin-badge status-${booking.status}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="admin-booking-grid">
                  <div>
                    <strong>Phone:</strong>{" "}
                    <a href={`tel:${booking.phone}`}>{booking.phone}</a>
                    {waPhone && (
                      <>
                        {" "}
                        •{" "}
                        <a
                          href={`https://wa.me/${waPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          WhatsApp
                        </a>
                      </>
                    )}
                  </div>
                  <div>
                    <strong>Trip Date:</strong> {booking.date}
                  </div>
                  <div>
                    <strong>Route:</strong> {booking.pickup} →{" "}
                    {booking.destination}
                  </div>
                  <div>
                    <strong>Vehicle:</strong> {booking.vehicle}
                  </div>
                  {booking.message && (
                    <div className="admin-booking-note">
                      <strong>Requirement:</strong> {booking.message}
                    </div>
                  )}
                </div>

                <div className="admin-booking-actions">
                  <label>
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
                    className="admin-btn admin-btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const isConvexConfigured = useConvexConfigured();

  if (!isConvexConfigured) {
    return (
      <div className="admin-login-wrap">
        <div className="admin-login-card">
          <h1>Setup Required</h1>
          <p>
            Configure <code>NEXT_PUBLIC_CONVEX_URL</code> and{" "}
            <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> in{" "}
            <code>.env.local</code> to enable the admin dashboard.
          </p>
          <Link href="/" className="admin-back-link">
            ← Back to Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <AuthLoading>
        <div className="admin-login-wrap">
          <div className="admin-login-card">
            <h1>Loading Admin Panel...</h1>
            <p>Verifying your session with Clerk and Convex.</p>
          </div>
        </div>
      </AuthLoading>

      <Unauthenticated>
        <div className="admin-login-wrap">
          <div className="admin-login-card">
            <h1>Admin Sign In</h1>
            <p>
              Sign in with your Clerk account to view and manage trip bookings.
            </p>
            <SignInButton mode="modal">
              <button type="button">Sign In with Clerk</button>
            </SignInButton>
            <Link href="/" className="admin-back-link">
              ← Back to Website
            </Link>
          </div>
        </div>
      </Unauthenticated>

      <Authenticated>
        <AdminDashboard />
      </Authenticated>
    </>
  );
}
