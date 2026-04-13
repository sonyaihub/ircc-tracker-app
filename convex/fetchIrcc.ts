"use node";

import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { CATEGORY_LABELS, CATEGORY_GROUPS } from "./categories";

/** Parse "About 44,100 people waiting" -> 44100 */
function parsePeopleCount(str: string): number | undefined {
  const match = str.match(/([\d,]+)/);
  if (!match) return undefined;
  return parseInt(match[1].replace(/,/g, ""), 10);
}

/** Parse "About 6 months" -> 6, "More than 10 years" -> 120 */
function parseMonths(str: string): number | undefined {
  if (str.includes("More than 10 years")) return 120;
  const match = str.match(/(\d+)\s*months?/);
  if (match) return parseInt(match[1], 10);
  return undefined;
}

// Action that fetches from IRCC and calls the mutation to store
export const fetchAndStore = internalAction({
  args: {},
  handler: async (ctx) => {
    const siteUrl =
      process.env.SITE_URL ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      "https://example.com";
    const res = await fetch(
      "https://www.canada.ca/content/dam/ircc/documents/json/flpt-en.json",
      {
        headers: {
          "User-Agent": `Mozilla/5.0 (compatible; IRCCTracker/1.0; +${siteUrl})`,
        },
      },
    );
    if (!res.ok) {
      throw new Error(`IRCC fetch failed: ${res.status}`);
    }

    const data = await res.json();
    const irccUpdatedDate =
      data["default-update"]?.flpt_lastupdated ?? "Unknown";
    const currentFlpt = data["current-flpt"] ?? {};
    const totalPeople = data["total-people"] ?? {};
    const rawPeopleAhead = data["people-ahead"] ?? {};

    const categories = Object.keys(currentFlpt).map((key) => ({
      category: key,
      label: CATEGORY_LABELS[key] ?? key,
      group: CATEGORY_GROUPS[key] ?? "other",
      processingTime: currentFlpt[key],
      processingMonths: parseMonths(currentFlpt[key]),
      totalPeopleWaiting: totalPeople[key] ?? "Unknown",
      totalPeopleCount: parsePeopleCount(totalPeople[key] ?? ""),
    }));

    // Parse people-ahead: keys are "category-YYYY/MM" -> group by category
    const peopleAheadMap: Record<string, Record<string, string>> = {};
    for (const [compositeKey, status] of Object.entries(rawPeopleAhead)) {
      // Key format: "fsw-2023/06" — split on first hyphen from the right
      // since category names can contain hyphens (e.g. "startup-visa-2023/06")
      const lastDash = compositeKey.lastIndexOf("-");
      if (lastDash === -1) continue;
      const possibleDate = compositeKey.slice(lastDash + 1);
      // Validate it looks like YYYY/MM
      if (!/^\d{4}\/\d{2}$/.test(possibleDate)) continue;
      const category = compositeKey.slice(0, lastDash);
      if (!peopleAheadMap[category]) {
        peopleAheadMap[category] = {};
      }
      peopleAheadMap[category][possibleDate] = status as string;
    }

    const peopleAhead = Object.entries(peopleAheadMap).map(
      ([category, monthlyData]) => ({
        category,
        monthlyData,
      }),
    );

    await ctx.runMutation(internal.ircc.storeSnapshot, {
      irccUpdatedDate,
      fetchedAt: Date.now(),
      categories,
      peopleAhead,
    });
  },
});
