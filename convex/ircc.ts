import { internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

// Internal mutation to store snapshot + processing time records
export const storeSnapshot = internalMutation({
  args: {
    irccUpdatedDate: v.string(),
    fetchedAt: v.number(),
    categories: v.array(
      v.object({
        category: v.string(),
        label: v.string(),
        group: v.string(),
        processingTime: v.string(),
        processingMonths: v.optional(v.number()),
        totalPeopleWaiting: v.string(),
        totalPeopleCount: v.optional(v.number()),
      }),
    ),
    peopleAhead: v.optional(
      v.array(
        v.object({
          category: v.string(),
          monthlyData: v.record(v.string(), v.string()),
        }),
      ),
    ),
  },
  handler: async (ctx, args) => {
    // Check if we already have a snapshot with this IRCC updated date
    const existing = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(1);

    if (
      existing.length > 0 &&
      existing[0].irccUpdatedDate === args.irccUpdatedDate
    ) {
      // Already have this data, skip
      return null;
    }

    const snapshotId = await ctx.db.insert("snapshots", {
      irccUpdatedDate: args.irccUpdatedDate,
      fetchedAt: args.fetchedAt,
    });

    for (const cat of args.categories) {
      await ctx.db.insert("processingTimes", {
        snapshotId,
        ...cat,
      });
    }

    if (args.peopleAhead) {
      for (const entry of args.peopleAhead) {
        await ctx.db.insert("peopleAhead", {
          snapshotId,
          category: entry.category,
          monthlyData: entry.monthlyData,
        });
      }
    }

    // Trigger notification check for subscribers
    await ctx.scheduler.runAfter(
      0,
      internal.notifications.checkAndNotify,
      { snapshotId },
    );

    return snapshotId;
  },
});

// Backfill mutation — same as storeSnapshot but skips notification triggers
export const backfillSnapshot = internalMutation({
  args: {
    irccUpdatedDate: v.string(),
    fetchedAt: v.number(),
    categories: v.array(
      v.object({
        category: v.string(),
        label: v.string(),
        group: v.string(),
        processingTime: v.string(),
        processingMonths: v.optional(v.number()),
        totalPeopleWaiting: v.string(),
        totalPeopleCount: v.optional(v.number()),
      }),
    ),
    peopleAhead: v.optional(
      v.array(
        v.object({
          category: v.string(),
          monthlyData: v.record(v.string(), v.string()),
        }),
      ),
    ),
  },
  handler: async (ctx, args) => {
    // Check if we already have a snapshot with this IRCC updated date
    const allSnapshots = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .take(100);

    if (allSnapshots.some((s) => s.irccUpdatedDate === args.irccUpdatedDate)) {
      console.log(`Skipping ${args.irccUpdatedDate} — already exists`);
      return null;
    }

    const snapshotId = await ctx.db.insert("snapshots", {
      irccUpdatedDate: args.irccUpdatedDate,
      fetchedAt: args.fetchedAt,
    });

    for (const cat of args.categories) {
      await ctx.db.insert("processingTimes", {
        snapshotId,
        ...cat,
      });
    }

    if (args.peopleAhead) {
      for (const entry of args.peopleAhead) {
        await ctx.db.insert("peopleAhead", {
          snapshotId,
          category: entry.category,
          monthlyData: entry.monthlyData,
        });
      }
    }

    console.log(`Backfilled: ${args.irccUpdatedDate}`);
    return snapshotId;
  },
});

// Internal queries used by the notification system
export const getSnapshotProcessingTimes = internalQuery({
  args: { snapshotId: v.id("snapshots") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("processingTimes")
      .withIndex("by_snapshotId", (q) => q.eq("snapshotId", args.snapshotId))
      .collect();
  },
});

export const getPreviousSnapshotId = internalQuery({
  args: { currentSnapshotId: v.id("snapshots") },
  handler: async (ctx, args) => {
    const current = await ctx.db.get(args.currentSnapshotId);
    if (!current) return null;

    const previous = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(2);

    // Find the one that isn't the current snapshot
    const prev = previous.find((s) => s._id !== args.currentSnapshotId);
    return prev?._id ?? null;
  },
});

export const getSnapshotPeopleAhead = internalQuery({
  args: {
    snapshotId: v.id("snapshots"),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("peopleAhead")
      .withIndex("by_category_and_snapshotId", (q) =>
        q.eq("category", args.category).eq("snapshotId", args.snapshotId),
      )
      .unique();
  },
});

// Internal query used by the fetch action to check recency
export const getLastFetchedAt = internalQuery({
  args: {},
  handler: async (ctx): Promise<number | null> => {
    const latest = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(1);
    return latest.length > 0 ? latest[0].fetchedAt : null;
  },
});
