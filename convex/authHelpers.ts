import { MutationCtx, QueryCtx } from "./_generated/server";

export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthorized: Please sign in.");
  }
  const adminUserId = process.env.ADMIN_USER_ID;
  if (adminUserId && identity.subject !== adminUserId) {
    throw new Error("Forbidden: Admin access only.");
  }
  const adminEmail = process.env.ADMIN_EMAIL;
  if (
    !adminUserId &&
    adminEmail &&
    identity.email?.toLowerCase() !== adminEmail.toLowerCase()
  ) {
    throw new Error("Forbidden: Admin access only.");
  }
  return identity;
}
