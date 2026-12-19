import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { requireAdmin } from "./authHelpers";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export const createInquiry = mutation({
  args: {
    name: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const digits = args.phone.replace(/\D/g, "");
    const phone = digits.length > 10 ? digits.slice(-10) : digits;
    const email = args.email?.trim();
    const message = args.message.trim();

    if (!name || !phone || !message) {
      throw new Error("Name, phone number, and message are required.");
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      throw new Error("Please enter a valid 10-digit mobile number.");
    }

    const inquiryId = await ctx.db.insert("inquiries", {
      name,
      phone,
      email: email || undefined,
      message,
      status: "new",
      createdAt: Date.now(),
    });

    const html = `
      <h2>New Customer Inquiry — Chauhan Tour &amp; Travels</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      ${email ? `<p><strong>Email:</strong> ${escapeHtml(email)}</p>` : ""}
      <p><strong>Message:</strong><br/>${escapeHtml(message)}</p>
    `;

    await ctx.scheduler.runAfter(0, internal.emails.sendNotificationEmail, {
      subject: `New Inquiry from ${name} (${phone})`,
      html,
      replyTo: email || undefined,
    });

    return inquiryId;
  },
});

export const listInquiries = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("inquiries")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();
  },
});

export const updateInquiryStatus = mutation({
  args: {
    inquiryId: v.id("inquiries"),
    status: v.union(v.literal("new"), v.literal("contacted")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.inquiryId, { status: args.status });
  },
});

export const deleteInquiry = mutation({
  args: {
    inquiryId: v.id("inquiries"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.inquiryId);
  },
});
