"use node";

import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { CATEGORY_LABELS, CATEGORY_GROUPS } from "./categories";

// Import historic JSON data files
import oct2025 from "./historicData/10-2025.json";
import nov2025 from "./historicData/11-2025.json";
import dec2025 from "./historicData/12-2025.json";
import jan2026 from "./historicData/01-2026.json";
import feb2026 from "./historicData/02-2026.json";
import mar2026 from "./historicData/03-2026.json";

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

type RawData = {
  "default-update": { flpt_lastupdated: string; flpt_interval: string };
  "total-people": Record<string, string>;
  "current-flpt": Record<string, string>;
  "people-ahead": Record<string, string>;
};

function transformData(data: RawData) {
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
    const lastDash = compositeKey.lastIndexOf("-");
    if (lastDash === -1) continue;
    const possibleDate = compositeKey.slice(lastDash + 1);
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

  return {
    irccUpdatedDate,
    fetchedAt: new Date(irccUpdatedDate).getTime(),
    categories,
    peopleAhead,
  };
}

// Chronologically ordered historic data files
const HISTORIC_FILES: RawData[] = [
  oct2025 as RawData,
  nov2025 as RawData,
  dec2025 as RawData,
  jan2026 as RawData,
  feb2026 as RawData,
  mar2026 as RawData,
];

export const backfillAll = internalAction({
  args: {},
  handler: async (ctx) => {
    for (const data of HISTORIC_FILES) {
      const transformed = transformData(data);
      console.log(`Backfilling: ${transformed.irccUpdatedDate}`);
      await ctx.runMutation(internal.ircc.backfillSnapshot, transformed);
    }
    console.log("Backfill complete!");
  },
});
