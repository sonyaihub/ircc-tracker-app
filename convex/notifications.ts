import { internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { CATEGORY_LABELS } from "./categories";

export const checkAndNotify = internalAction({
  args: { snapshotId: v.id("snapshots") },
  handler: async (ctx, args) => {
    // Get the previous snapshot to compare against
    const previousSnapshotId = await ctx.runQuery(
      internal.ircc.getPreviousSnapshotId,
      { currentSnapshotId: args.snapshotId },
    );

    if (!previousSnapshotId) {
      // First snapshot ever — nothing to compare
      return;
    }

    // Fetch processing times for both snapshots
    const [newTimes, oldTimes] = await Promise.all([
      ctx.runQuery(internal.ircc.getSnapshotProcessingTimes, {
        snapshotId: args.snapshotId,
      }),
      ctx.runQuery(internal.ircc.getSnapshotProcessingTimes, {
        snapshotId: previousSnapshotId,
      }),
    ]);

    // Build lookup for old times by category
    const oldByCategory: Record<
      string,
      { processingMonths?: number; processingTime: string }
    > = {};
    for (const t of oldTimes) {
      oldByCategory[t.category] = {
        processingMonths: t.processingMonths,
        processingTime: t.processingTime,
      };
    }

    // Find categories with changes
    const changedCategories: Array<{
      category: string;
      oldProcessingTime: string;
      newProcessingTime: string;
      oldMonths?: number;
      newMonths?: number;
    }> = [];

    for (const newTime of newTimes) {
      const old = oldByCategory[newTime.category];
      if (!old) continue;

      // Compare processing months (primary) or raw text (fallback)
      const monthsChanged =
        newTime.processingMonths !== undefined &&
        old.processingMonths !== undefined &&
        newTime.processingMonths !== old.processingMonths;

      const textChanged =
        !monthsChanged && newTime.processingTime !== old.processingTime;

      if (monthsChanged || textChanged) {
        changedCategories.push({
          category: newTime.category,
          oldProcessingTime: old.processingTime,
          newProcessingTime: newTime.processingTime,
          oldMonths: old.processingMonths,
          newMonths: newTime.processingMonths,
        });
      }
    }

    if (changedCategories.length === 0) {
      return;
    }

    // For each changed category, notify active subscribers
    for (const change of changedCategories) {
      const subscribers = await ctx.runQuery(
        internal.subscriptions.getActiveSubscribersByCategory,
        { category: change.category },
      );

      if (subscribers.length === 0) continue;

      // Fetch people-ahead data for this category from both snapshots
      const [newPeopleAhead] = await Promise.all([
        ctx.runQuery(internal.ircc.getSnapshotPeopleAhead, {
          snapshotId: args.snapshotId,
          category: change.category,
        }),
        ctx.runQuery(internal.ircc.getSnapshotPeopleAhead, {
          snapshotId: previousSnapshotId,
          category: change.category,
        }),
      ]);

      const direction: "faster" | "slower" | "unchanged" =
        change.newMonths !== undefined && change.oldMonths !== undefined
          ? change.newMonths < change.oldMonths
            ? "faster"
            : change.newMonths > change.oldMonths
              ? "slower"
              : "unchanged"
          : "unchanged";

      // Schedule one email per subscriber
      for (const subscriber of subscribers) {
        const peopleAheadText =
          newPeopleAhead?.monthlyData?.[subscriber.dateEnrolled];

        await ctx.scheduler.runAfter(
          0,
          internal.sendEmail.sendChangeNotification,
          {
            to: subscriber.email,
            category: change.category,
            categoryLabel:
              CATEGORY_LABELS[change.category] ?? change.category,
            oldProcessingTime: change.oldProcessingTime,
            newProcessingTime: change.newProcessingTime,
            processingDirection: direction,
            peopleAheadText,
            dateEnrolled: subscriber.dateEnrolled,
          },
        );
      }
    }
  },
});

/**
 * Test function: manually send an update email to a specific user.
 * Call from the Convex dashboard. It finds the user's active subscriptions,
 * gets the latest snapshot data, and sends a change notification for each.
 */
export const testSendUpdateToUser = internalAction({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    // Get the user's active subscriptions
    const subscriptions: Array<{
      _id: string;
      category: string;
      dateEnrolled: string;
      email: string;
      status: string;
    }> = await ctx.runQuery(
      internal.notifications.getActiveSubscriptionsForEmail,
      { email: args.email },
    );

    if (subscriptions.length === 0) {
      throw new Error(`No active subscriptions found for ${args.email}`);
    }

    // Get the two most recent snapshots
    const { currentSnapshotId, previousSnapshotId } = await ctx.runQuery(
      internal.notifications.getTwoLatestSnapshots,
      {},
    );

    if (!currentSnapshotId || !previousSnapshotId) {
      throw new Error("Need at least 2 snapshots to generate a comparison");
    }

    const results: Array<{ category: string; status: string }> = [];

    for (const sub of subscriptions) {
      const [newTimes, oldTimes] = await Promise.all([
        ctx.runQuery(internal.ircc.getSnapshotProcessingTimes, {
          snapshotId: currentSnapshotId,
        }),
        ctx.runQuery(internal.ircc.getSnapshotProcessingTimes, {
          snapshotId: previousSnapshotId,
        }),
      ]);

      const newTime = newTimes.find((t) => t.category === sub.category);
      const oldTime = oldTimes.find((t) => t.category === sub.category);

      if (!newTime) {
        results.push({ category: sub.category, status: "no_data" });
        continue;
      }

      const oldProcessingTime = oldTime?.processingTime ?? "N/A";
      const newProcessingTime = newTime.processingTime;

      const direction: "faster" | "slower" | "unchanged" =
        newTime.processingMonths !== undefined &&
        oldTime?.processingMonths !== undefined
          ? newTime.processingMonths < oldTime.processingMonths
            ? "faster"
            : newTime.processingMonths > oldTime.processingMonths
              ? "slower"
              : "unchanged"
          : "unchanged";

      // Get people-ahead data
      const newPeopleAhead = await ctx.runQuery(
        internal.ircc.getSnapshotPeopleAhead,
        { snapshotId: currentSnapshotId, category: sub.category },
      );
      const peopleAheadText =
        newPeopleAhead?.monthlyData?.[sub.dateEnrolled];

      await ctx.scheduler.runAfter(
        0,
        internal.sendEmail.sendChangeNotification,
        {
          to: args.email,
          category: sub.category,
          categoryLabel: CATEGORY_LABELS[sub.category] ?? sub.category,
          oldProcessingTime,
          newProcessingTime,
          processingDirection: direction,
          peopleAheadText,
          dateEnrolled: sub.dateEnrolled,
        },
      );

      results.push({ category: sub.category, status: "sent" });
    }

    return results;
  },
});

export const getActiveSubscriptionsForEmail = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("subscriptions")
      .withIndex("by_email_and_category", (q) => q.eq("email", args.email))
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();
  },
});

export const getTwoLatestSnapshots = internalQuery({
  args: {},
  handler: async (ctx) => {
    const snapshots = await ctx.db
      .query("snapshots")
      .order("desc")
      .take(2);

    return {
      currentSnapshotId: snapshots[0]?._id ?? null,
      previousSnapshotId: snapshots[1]?._id ?? null,
    };
  },
});
