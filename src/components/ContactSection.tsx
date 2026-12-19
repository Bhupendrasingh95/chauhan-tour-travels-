"use client";

import { FormEvent, useState } from "react";
import { useMutation } from "convex/react";
import { useConvexConfigured } from "@/components/ConvexClientProvider";
import {
  EMAIL_ADDRESS,
  MAPS_URL,
  PHONE_DISPLAY,
  PHONE_TEL,
  WHATSAPP_NUMBER,
} from "@/data/siteData";
import { CreateInquiryArgs, createInquiryRef } from "@/lib/convexRefs";

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#092b63] focus:ring-2 focus:ring-[#092b63]/15 sm:text-base";

function QuickInquiryForm({
  onSubmitInquiry,
}: {
  onSubmitInquiry?: (args: CreateInquiryArgs) => Promise<string>;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!onSubmitInquiry) {
      window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
        `Inquiry from ${name}`
      )}&body=${encodeURIComponent(
        `Name: ${name}\nPhone: ${phone}\nMessage: ${message}`
      )}`;
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitInquiry({
        name,
        phone,
        email: email.trim() || undefined,
        message,
      });
      setFeedback({
        type: "success",
        text: "Thank you! Your inquiry has been sent. We will contact you shortly.",
      });
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to send inquiry.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200/70 sm:p-8"
    >
      <h3 className="mb-1 text-xl font-extrabold text-[#092b63] sm:text-2xl">
        Send an Inquiry
      </h3>
      <p className="mb-5 text-sm text-slate-500">
        Have a question or custom tour request? Send us a quick message.
      </p>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <input
          type="text"
          placeholder="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={INPUT_CLASS}
        />
        <input
          type="tel"
          placeholder="10-Digit Mobile Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          className={INPUT_CLASS}
        />
        <div className="sm:col-span-2">
          <input
            type="email"
            placeholder="Your Email (Optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="sm:col-span-2">
          <textarea
            rows={3}
            placeholder="Write your inquiry or tour details..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-4 rounded-xl border px-4 py-3 text-sm font-semibold ${
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-rose-300 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#092b63] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0b3882] disabled:opacity-60 sm:text-base"
      >
        {submitting ? "Sending Inquiry..." : "📧 Send Inquiry"}
      </button>
    </form>
  );
}

function QuickInquiryWithConvex() {
  const createInquiry = useMutation(createInquiryRef);
  return (
    <QuickInquiryForm onSubmitInquiry={(args) => createInquiry(args)} />
  );
}

export default function ContactSection() {
  const isConvexConfigured = useConvexConfigured();

  return (
    <section
      id="contact"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 2xl:max-w-[1400px]"
    >
      <h2 className="mb-8 text-center text-2xl font-extrabold text-[#092b63] sm:mb-10 sm:text-3xl lg:text-4xl">
        Contact Chauhan Tour &amp; Travels
      </h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="flex flex-col justify-between rounded-2xl bg-white p-6 text-center shadow-lg ring-1 ring-slate-200/70 sm:p-8 lg:text-left">
          <div>
            <h3 className="mb-4 text-xl font-extrabold text-[#092b63] sm:text-2xl">
              Our Office
            </h3>

            <p className="text-sm text-slate-700 sm:text-base">
              📍 132 Feet Ring Road, Opposite Wali Nath Chowk BRTS Bus Stand,
              Naranpura - Sola Road, Ahmedabad
            </p>

            <p className="mt-3 text-sm sm:text-base">
              📞{" "}
              <a
                href={PHONE_TEL}
                className="font-bold text-[#092b63] hover:underline"
              >
                {PHONE_DISPLAY}
              </a>
            </p>

            <p className="mt-2 text-sm break-all sm:text-base">
              📧{" "}
              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="font-bold text-[#092b63] hover:underline"
              >
                {EMAIL_ADDRESS}
              </a>
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#092b63] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0b3882]"
                href={PHONE_TEL}
              >
                📞 Call Us
              </a>

              <a
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#25d366] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1ebe5b]"
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                💬 WhatsApp
              </a>

              <a
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#092b63] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0b3882]"
                href={`mailto:${EMAIL_ADDRESS}`}
              >
                📧 Email
              </a>

              <a
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#092b63] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0b3882]"
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                📍 Get Directions
              </a>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-sm font-semibold text-slate-600">
              📍 Ahmedabad, Gujarat
            </p>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Car Rental • Tour Packages • Airport Transfer • Outstation
            </p>
          </div>
        </div>

        {isConvexConfigured ? <QuickInquiryWithConvex /> : <QuickInquiryForm />}
      </div>
    </section>
  );
}
