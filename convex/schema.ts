import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // One row per data fetch — stores the IRCC "last updated" date and fetch timestamp
  snapshots: defineTable({
    irccUpdatedDate: v.string(), // e.g. "April 7, 2026"
    fetchedAt: v.number(), // Date.now() when we pulled
  }).index("by_fetchedAt", ["fetchedAt"]),

  // One row per category per snapshot — normalized processing data
  processingTimes: defineTable({
    snapshotId: v.id("snapshots"),
    category: v.string(), // e.g. "fsw", "cec"
    label: v.string(), // human-readable label
    group: v.string(), // "economic", "family", "refugee", "citizenship"
    processingTime: v.string(), // e.g. "About 6 months"
    processingMonths: v.optional(v.number()), // parsed numeric months (null for "More than 10 years")
    totalPeopleWaiting: v.string(), // e.g. "About 44,100 people waiting"
    totalPeopleCount: v.optional(v.number()), // parsed numeric count
  })
    .index("by_snapshotId", ["snapshotId"])
    .index("by_category_and_snapshotId", ["category", "snapshotId"]),

  // One row per category per snapshot — "people ahead of you" by application month
  peopleAhead: defineTable({
    snapshotId: v.id("snapshots"),
    category: v.string(), // e.g. "fsw"
    // Map of "YYYY/MM" -> status text (e.g. "About 500 people ahead of you")
    monthlyData: v.record(v.string(), v.string()),
  })
    .index("by_snapshotId", ["snapshotId"])
    .index("by_category_and_snapshotId", ["category", "snapshotId"]),

  // Notification subscriptions — users watching a specific category
  subscriptions: defineTable({
    email: v.string(),
    category: v.string(), // e.g. "fsw"
    dateEnrolled: v.string(), // "YYYY/MM" format, matches peopleAhead keys
    status: v.string(), // "active" | "unsubscribed"
    createdAt: v.number(),
  })
    .index("by_email_and_category", ["email", "category"])
    .index("by_category_and_status", ["category", "status"]),

  // Email send log — tracks every email sent via Resend
  emailLogs: defineTable({
    to: v.string(),
    subject: v.string(),
    template: v.string(), // e.g. "welcome"
    resendId: v.optional(v.string()),
    status: v.string(), // "sent" | "failed"
    error: v.optional(v.string()),
    sentAt: v.number(),
  })
    .index("by_sentAt", ["sentAt"])
    .index("by_status", ["status"]),
});
