import { internalAction } from "./_generated/server";
import { v } from "convex/values";

export const sendNotificationEmail = internalAction({
  args: {
    subject: v.string(),
    html: v.string(),
    replyTo: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.warn(
        "RESEND_API_KEY is not set in Convex environment. Skipping email notification."
      );
      return { sent: false, reason: "missing_api_key" };
    }

    const toEmail =
      process.env.NOTIFY_EMAIL ?? "bhupendrasinghchouhan2272002@gmail.com";
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ??
      "Chauhan Tour & Travels <onboarding@resend.dev>";

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: args.subject,
        html: args.html,
        ...(args.replyTo ? { reply_to: args.replyTo } : {}),
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Resend email error:", response.status, errorBody);
      return { sent: false, reason: errorBody };
    }

    return { sent: true };
  },
});
