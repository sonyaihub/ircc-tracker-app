import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";

export const logEmailSend = internalMutation({
  args: {
    to: v.string(),
    subject: v.string(),
    template: v.string(),
    resendId: v.optional(v.string()),
    status: v.string(),
    error: v.optional(v.string()),
    sentAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("emailLogs", args);
  },
});

export const listRecentEmails = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("emailLogs")
      .withIndex("by_sentAt")
      .order("desc")
      .take(50);
  },
});
