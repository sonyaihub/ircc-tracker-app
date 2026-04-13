import { mutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { CATEGORY_LABELS } from "./categories";
import { rateLimiter } from "./rateLimits";

export const createSubscription = mutation({
  args: {
    email: v.string(),
    category: v.string(),
    dateEnrolled: v.string(),
  },
  handler: async (ctx, args) => {
    await rateLimiter.limit(ctx, "subscriptionGlobal", { throws: true });
    await rateLimiter.limit(ctx, "createSubscription", {
      key: args.email,
      throws: true,
    });

    // Check for existing subscription with this email + category
    const existing = await ctx.db
      .query("subscriptions")
      .withIndex("by_email_and_category", (q) =>
        q.eq("email", args.email).eq("category", args.category),
      )
      .unique();

    if (existing) {
      if (existing.status === "active") {
        return { status: "already_subscribed" as const };
      }
      // Reactivate unsubscribed entry
      await ctx.db.patch(existing._id, {
        status: "active",
        dateEnrolled: args.dateEnrolled,
      });
      await ctx.scheduler.runAfter(
        0,
        internal.sendEmail.sendSubscriptionConfirmation,
        {
          to: args.email,
          category: args.category,
          categoryLabel: CATEGORY_LABELS[args.category] ?? args.category,
        },
      );
      return { status: "resubscribed" as const };
    }

    // Create new subscription
    await ctx.db.insert("subscriptions", {
      email: args.email,
      category: args.category,
      dateEnrolled: args.dateEnrolled,
      status: "active",
      createdAt: Date.now(),
    });

    await ctx.scheduler.runAfter(
      0,
      internal.sendEmail.sendSubscriptionConfirmation,
      {
        to: args.email,
        category: args.category,
        categoryLabel: CATEGORY_LABELS[args.category] ?? args.category,
      },
    );

    return { status: "created" as const };
  },
});

export const unsubscribe = mutation({
  args: {
    email: v.string(),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    await rateLimiter.limit(ctx, "unsubscribe", {
      key: args.email,
      throws: true,
    });

    const existing = await ctx.db
      .query("subscriptions")
      .withIndex("by_email_and_category", (q) =>
        q.eq("email", args.email).eq("category", args.category),
      )
      .unique();

    // Always return success to avoid leaking whether an email exists
    if (existing && existing.status === "active") {
      await ctx.db.patch(existing._id, { status: "unsubscribed" });
    }

    return { status: "success" as const };
  },
});

export const unsubscribeAll = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    await rateLimiter.limit(ctx, "unsubscribe", {
      key: args.email,
      throws: true,
    });

    // Find all active subscriptions for this email
    const subscriptions = await ctx.db
      .query("subscriptions")
      .withIndex("by_email_and_category", (q) => q.eq("email", args.email))
      .collect();

    for (const sub of subscriptions) {
      if (sub.status === "active") {
        await ctx.db.patch(sub._id, { status: "unsubscribed" });
      }
    }

    // Always return success to avoid leaking email existence
    return { status: "success" as const };
  },
});

export const getActiveSubscribersByCategory = internalQuery({
  args: { category: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("subscriptions")
      .withIndex("by_category_and_status", (q) =>
        q.eq("category", args.category).eq("status", "active"),
      )
      .collect();
  },
});
