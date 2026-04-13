import type { FunctionReturnType } from "convex/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../convex/_generated/api";
import { CATEGORY_LABELS } from "../../../convex/categories";
import { siteConfig } from "@/lib/site-config";

type SnapshotData = FunctionReturnType<typeof api.queries.getLatestSnapshot>;

const GROUP_LABELS: Record<string, string> = {
  economic: "Economic Immigration",
  family: "Family Sponsorship",
  refugee: "Refugees & Protected Persons",
  citizenship: "Citizenship",
};

const GROUP_ORDER = ["economic", "family", "refugee", "citizenship"];

export async function GET() {
  const data = await fetchQuery(api.queries.getLatestSnapshot);

  const lines: string[] = [
    "# IRCC Processing Times Tracker",
    "",
    `> A free, open tool that tracks Canadian immigration application processing times published by Immigration, Refugees and Citizenship Canada (IRCC). Updated daily at ${siteConfig.url}`,
    "",
    "## About",
    "",
    "IRCC Processing Times Tracker collects and displays official processing time data from IRCC (Immigration, Refugees and Citizenship Canada). The data is fetched daily from the official IRCC JSON feed and stored historically to show trends over time. All processing times originate from the Government of Canada.",
    "",
    "## What this site provides",
    "",
    `- [Homepage](${siteConfig.url}): Current processing times for all major IRCC application categories with historical trend charts`,
    "- Real-time comparison between current and previous processing time snapshots",
    "- Total applicant counts per category (people waiting)",
    "- Email notifications when processing times change for tracked categories",
    "",
  ];

  if (data) {
    const updatedDate = data.snapshot.irccUpdatedDate;
    lines.push(`## Current processing times (as of ${updatedDate})`, "");

    // Group processing times by group
    const grouped: Record<string, typeof data.processingTimes> = {};
    for (const pt of data.processingTimes) {
      if (!grouped[pt.group]) grouped[pt.group] = [];
      grouped[pt.group].push(pt);
    }

    for (const group of GROUP_ORDER) {
      const items = grouped[group];
      if (!items || items.length === 0) continue;

      lines.push(`### ${GROUP_LABELS[group] ?? group}`, "");
      for (const pt of items) {
        const label = CATEGORY_LABELS[pt.category] ?? pt.label;
        lines.push(
          `- ${label}: ${pt.processingTime} (${pt.totalPeopleWaiting})`,
        );
      }
      lines.push("");
    }
  }

  lines.push(
    "## Data source",
    "",
    "All data is sourced from the official IRCC processing times JSON feed published by the Government of Canada at canada.ca. Processing times are updated monthly by IRCC and fetched daily by this tracker.",
    "",
    "## Key facts",
    "",
    "- Processing times are measured in months from application submission to final decision",
    "- Each category shows both the current processing time and the number of people waiting",
    "- Historical data allows users to see whether processing is speeding up or slowing down",
    "- The tracker covers 30+ immigration application sub-categories",
    "- Data is free to access with no account required",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
