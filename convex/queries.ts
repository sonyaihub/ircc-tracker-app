import { query } from "./_generated/server";
import { v } from "convex/values";

// Get the latest snapshot with all its processing time records
export const getLatestSnapshot = query({
  args: {},
  handler: async (ctx) => {
    const snapshot = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(1);

    if (snapshot.length === 0) return null;

    const latest = snapshot[0];
    const processingTimes = await ctx.db
      .query("processingTimes")
      .withIndex("by_snapshotId", (q) => q.eq("snapshotId", latest._id))
      .take(100);

    return {
      snapshot: latest,
      processingTimes,
    };
  },
});

// Get the previous snapshot (for comparison/trend)
export const getPreviousSnapshot = query({
  args: {},
  handler: async (ctx) => {
    const snapshots = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(2);

    if (snapshots.length < 2) return null;

    const previous = snapshots[1];
    const processingTimes = await ctx.db
      .query("processingTimes")
      .withIndex("by_snapshotId", (q) => q.eq("snapshotId", previous._id))
      .take(100);

    return {
      snapshot: previous,
      processingTimes,
    };
  },
});

// Get history for a specific category across all snapshots
export const getCategoryHistory = query({
  args: { category: v.string() },
  handler: async (ctx, args) => {
    const records = await ctx.db
      .query("processingTimes")
      .withIndex("by_category_and_snapshotId", (q) =>
        q.eq("category", args.category)
      )
      .take(100);

    // Enrich with snapshot dates
    const enriched = await Promise.all(
      records.map(async (record) => {
        const snapshot = await ctx.db.get(record.snapshotId);
        return {
          ...record,
          irccUpdatedDate: snapshot?.irccUpdatedDate ?? "Unknown",
          fetchedAt: snapshot?.fetchedAt ?? 0,
        };
      })
    );

    return enriched.sort((a, b) => a.fetchedAt - b.fetchedAt);
  },
});

// Get people-ahead data for a specific category from the latest snapshot
export const getPeopleAhead = query({
  args: { category: v.string() },
  handler: async (ctx, args) => {
    const snapshot = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(1);

    if (snapshot.length === 0) return null;

    const latest = snapshot[0];
    const record = await ctx.db
      .query("peopleAhead")
      .withIndex("by_category_and_snapshotId", (q) =>
        q.eq("category", args.category).eq("snapshotId", latest._id),
      )
      .take(1);

    if (record.length === 0) return null;

    return {
      snapshotId: latest._id,
      irccUpdatedDate: latest.irccUpdatedDate,
      category: record[0].category,
      monthlyData: record[0].monthlyData,
    };
  },
});

// List all snapshots (metadata only, for a timeline selector)
export const listSnapshots = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(50);
  },
});

// Get sparkline data for ALL categories in one query (avoids 28 separate subscriptions)
export const getAllCategorySparklines = query({
  args: {},
  handler: async (ctx) => {
    const snapshots = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(50);

    const result: Record<
      string,
      Array<{ date: string; months: number | undefined; fetchedAt: number }>
    > = {};

    for (const snap of snapshots) {
      const records = await ctx.db
        .query("processingTimes")
        .withIndex("by_snapshotId", (q) => q.eq("snapshotId", snap._id))
        .take(100);

      for (const r of records) {
        if (!result[r.category]) result[r.category] = [];
        result[r.category].push({
          date: snap.irccUpdatedDate,
          months: r.processingMonths,
          fetchedAt: snap.fetchedAt,
        });
      }
    }

    // Reverse each array so it's chronological (oldest first)
    for (const key of Object.keys(result)) {
      result[key].reverse();
    }

    return result;
  },
});

// Get detailed data for a single category (for the detail dialog)
export const getCategoryDetail = query({
  args: { category: v.string() },
  handler: async (ctx, args) => {
    // 1. Full history for this category
    const records = await ctx.db
      .query("processingTimes")
      .withIndex("by_category_and_snapshotId", (q) =>
        q.eq("category", args.category)
      )
      .take(300);

    const history = await Promise.all(
      records.map(async (record) => {
        const snapshot = await ctx.db.get(record.snapshotId);
        return {
          ...record,
          irccUpdatedDate: snapshot?.irccUpdatedDate ?? "Unknown",
          fetchedAt: snapshot?.fetchedAt ?? 0,
        };
      })
    );
    history.sort((a, b) => a.fetchedAt - b.fetchedAt);

    // 2. People-ahead from latest snapshot
    const latestSnap = await ctx.db
      .query("snapshots")
      .withIndex("by_fetchedAt")
      .order("desc")
      .take(1);

    let peopleAhead: Record<string, string> | null = null;
    if (latestSnap.length > 0) {
      const pa = await ctx.db
        .query("peopleAhead")
        .withIndex("by_category_and_snapshotId", (q) =>
          q
            .eq("category", args.category)
            .eq("snapshotId", latestSnap[0]._id)
        )
        .take(1);
      if (pa.length > 0) peopleAhead = pa[0].monthlyData;
    }

    // 3. All-time high/low
    const months = history
      .filter((h) => h.processingMonths !== undefined)
      .map((h) => h.processingMonths!);
    const allTimeHigh = months.length > 0 ? Math.max(...months) : undefined;
    const allTimeLow = months.length > 0 ? Math.min(...months) : undefined;

    return { history, peopleAhead, allTimeHigh, allTimeLow };
  },
});
