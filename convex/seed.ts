import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";

// Baseline processing months and people counts for each category.
// Values will fluctuate randomly around these baselines across snapshots.
const CATEGORY_BASELINES: Record<
  string,
  {
    label: string;
    group: string;
    baseMonths: number;
    basePeople: number;
  }
> = {
  aip: {
    label: "Atlantic Immigration Program",
    group: "economic",
    baseMonths: 12,
    basePeople: 18000,
  },
  caregiver: {
    label: "Caregiver",
    group: "family",
    baseMonths: 24,
    basePeople: 22000,
  },
  cec: {
    label: "Canadian Experience Class",
    group: "economic",
    baseMonths: 6,
    basePeople: 44000,
  },
  fsw: {
    label: "Federal Skilled Worker",
    group: "economic",
    baseMonths: 6,
    basePeople: 85000,
  },
  "government-refugees-quebec": {
    label: "Government Refugees (Quebec)",
    group: "refugee",
    baseMonths: 18,
    basePeople: 3500,
  },
  "government-refugees-roc": {
    label: "Government Refugees (Rest of Canada)",
    group: "refugee",
    baseMonths: 15,
    basePeople: 12000,
  },
  "humanitarian-quebec": {
    label: "Humanitarian & Compassionate (Quebec)",
    group: "refugee",
    baseMonths: 36,
    basePeople: 5000,
  },
  "humanitarian-roc": {
    label: "Humanitarian & Compassionate (Rest of Canada)",
    group: "refugee",
    baseMonths: 30,
    basePeople: 18000,
  },
  "pgp-quebec": {
    label: "Parents & Grandparents (Quebec)",
    group: "family",
    baseMonths: 24,
    basePeople: 8000,
  },
  "pgp-roc": {
    label: "Parents & Grandparents (Rest of Canada)",
    group: "family",
    baseMonths: 20,
    basePeople: 52000,
  },
  "pnp-base": {
    label: "Provincial Nominee (Base)",
    group: "economic",
    baseMonths: 18,
    basePeople: 65000,
  },
  "pnp-ee": {
    label: "Provincial Nominee (Express Entry)",
    group: "economic",
    baseMonths: 6,
    basePeople: 30000,
  },
  qsw: {
    label: "Quebec Skilled Worker",
    group: "economic",
    baseMonths: 20,
    basePeople: 14000,
  },
  "quebec-business": {
    label: "Quebec Business",
    group: "economic",
    baseMonths: 48,
    basePeople: 6000,
  },
  "self-employed": {
    label: "Self-Employed",
    group: "economic",
    baseMonths: 40,
    basePeople: 9000,
  },
  "startup-visa": {
    label: "Start-up Visa",
    group: "economic",
    baseMonths: 36,
    basePeople: 7000,
  },
  "spousal-canada-quebec": {
    label: "Spousal (In Canada, Quebec)",
    group: "family",
    baseMonths: 14,
    basePeople: 6000,
  },
  "spousal-canada-roc": {
    label: "Spousal (In Canada, Rest of Canada)",
    group: "family",
    baseMonths: 12,
    basePeople: 38000,
  },
  "spousal-abroad-quebec": {
    label: "Spousal (Abroad, Quebec)",
    group: "family",
    baseMonths: 12,
    basePeople: 5000,
  },
  "spousal-abroad-roc": {
    label: "Spousal (Abroad, Rest of Canada)",
    group: "family",
    baseMonths: 10,
    basePeople: 25000,
  },
  "protected-persons-in-canada-roc": {
    label: "Protected Persons (Rest of Canada)",
    group: "refugee",
    baseMonths: 14,
    basePeople: 11000,
  },
  "protected-persons-in-canada-quebec": {
    label: "Protected Persons (Quebec)",
    group: "refugee",
    baseMonths: 16,
    basePeople: 4000,
  },
  "dependants-abroad-roc": {
    label: "Dependants Abroad (Rest of Canada)",
    group: "family",
    baseMonths: 12,
    basePeople: 9000,
  },
  "dependants-abroad-quebec": {
    label: "Dependants Abroad (Quebec)",
    group: "family",
    baseMonths: 14,
    basePeople: 3000,
  },
  "citizen-grants": {
    label: "Citizenship Grants",
    group: "citizenship",
    baseMonths: 5,
    basePeople: 120000,
  },
  "citizen-proofs": {
    label: "Citizenship Proofs",
    group: "citizenship",
    baseMonths: 10,
    basePeople: 15000,
  },
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Simple seeded PRNG (mulberry32) so results are reproducible */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatPeopleString(count: number): string {
  const rounded = Math.round(count / 100) * 100;
  return `About ${rounded.toLocaleString("en-US")} people waiting`;
}

function formatMonthsString(months: number): string {
  if (months >= 120) return "More than 10 years";
  return `About ${months} months`;
}

/**
 * Generates ~24 historical snapshots (biweekly over 12 months)
 * and inserts them into the dev database.
 */
export const backfill = internalAction({
  args: {},
  handler: async (ctx) => {
    const rand = mulberry32(42);
    const now = Date.now();
    const BIWEEKLY_MS = 14 * 24 * 60 * 60 * 1000;
    const NUM_SNAPSHOTS = 24;

    // Per-category random walk state: start from baseline and drift
    const categoryState: Record<string, { months: number; people: number }> =
      {};
    for (const [key, baseline] of Object.entries(CATEGORY_BASELINES)) {
      categoryState[key] = {
        months: baseline.baseMonths,
        people: baseline.basePeople,
      };
    }

    for (let i = NUM_SNAPSHOTS - 1; i >= 0; i--) {
      const fetchedAt = now - i * BIWEEKLY_MS;
      const date = new Date(fetchedAt);
      const irccUpdatedDate = `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

      const categories = Object.entries(CATEGORY_BASELINES).map(
        ([key, baseline]) => {
          const state = categoryState[key];

          // Random walk: drift months by -2 to +2, clamped to [1, baseline*2]
          const monthsDelta = Math.floor(rand() * 5) - 2;
          state.months = Math.max(
            1,
            Math.min(baseline.baseMonths * 2, state.months + monthsDelta),
          );

          // Random walk: drift people by -10% to +10%
          const peopleDelta = (rand() - 0.5) * 0.2 * baseline.basePeople;
          state.people = Math.max(
            100,
            Math.round(state.people + peopleDelta),
          );

          const processingMonths =
            state.months >= 120 ? undefined : state.months;

          return {
            category: key,
            label: baseline.label,
            group: baseline.group,
            processingTime: formatMonthsString(state.months),
            processingMonths,
            totalPeopleWaiting: formatPeopleString(state.people),
            totalPeopleCount: Math.round(state.people / 100) * 100,
          };
        },
      );

      // Generate people-ahead data for each category
      const peopleAhead = Object.entries(CATEGORY_BASELINES).map(
        ([key, baseline]) => {
          const monthlyData: Record<string, string> = {};
          // Generate entries from 2016/01 up to the snapshot date
          const snapshotDate = new Date(fetchedAt);
          for (let y = 2016; y <= snapshotDate.getFullYear(); y++) {
            const maxMonth =
              y === snapshotDate.getFullYear()
                ? snapshotDate.getMonth() + 1
                : 12;
            for (let m = 1; m <= maxMonth; m++) {
              const monthKey = `${y}/${String(m).padStart(2, "0")}`;
              // Older dates → fewer people ahead, newer dates → more
              const monthsAgo =
                (snapshotDate.getFullYear() - y) * 12 +
                (snapshotDate.getMonth() + 1 - m);
              const baseCount = Math.max(
                0,
                baseline.basePeople * (1 - monthsAgo / (baseline.baseMonths * 3)),
              );
              const jitter = (rand() - 0.5) * 0.3 * baseCount;
              const count = Math.max(0, Math.round(baseCount + jitter));

              if (count < 100) {
                monthlyData[monthKey] = "Less than 100 people ahead of you";
              } else {
                const rounded = Math.round(count / 100) * 100;
                monthlyData[monthKey] = `About ${rounded.toLocaleString("en-US")} people ahead of you`;
              }
            }
          }
          return { category: key, monthlyData };
        },
      );

      await ctx.runMutation(internal.ircc.storeSnapshot, {
        irccUpdatedDate,
        fetchedAt,
        categories,
        peopleAhead,
      });

      console.log(`Inserted snapshot: ${irccUpdatedDate}`);
    }

    console.log(`Backfill complete: ${NUM_SNAPSHOTS} snapshots inserted.`);
  },
});
