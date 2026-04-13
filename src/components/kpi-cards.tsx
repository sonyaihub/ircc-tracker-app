"use client";

import { useMemo } from "react";
import {
  ClockIcon,
  UsersIcon,
  LightningIcon,
  DatabaseIcon,
} from "@phosphor-icons/react";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormatMonths } from "@/lib/format";
import { Sparkline } from "@/components/sparkline";
import { T, Var, useGT } from "gt-next";

type ProcessingItem = {
  category: string;
  label: string;
  processingMonths?: number;
  totalPeopleCount?: number;
};

export function KpiCards({
  items,
  hasPreviousData,
  irccUpdatedDate,
  sparklineData,
}: {
  items: ProcessingItem[];
  hasPreviousData: boolean;
  irccUpdatedDate?: string;
  sparklineData?: Record<string, Array<{ months: number | undefined }>>;
}) {
  const t = useGT();
  const formatMonths = useFormatMonths();

  const totalWaiting = items.reduce(
    (sum, pt) => sum + (pt.totalPeopleCount ?? 0),
    0,
  );

  const fastestCategory = items.reduce(
    (best, pt) => {
      if (
        pt.processingMonths !== undefined &&
        (best === null || pt.processingMonths < best.processingMonths!)
      )
        return pt;
      return best;
    },
    null as ProcessingItem | null,
  );

  // Aggregate sparkline: sum of all totalPeopleCount per snapshot isn't in sparkline data,
  // but we can build a "total waiting trend" by summing processing months across categories
  // Actually, let's show the total waiting sparkline from the sparkline data
  const totalWaitingSparkline = useMemo(() => {
    if (!sparklineData) return [];
    // Group data points by fetchedAt index (all categories have same number of data points)
    const categories = Object.keys(sparklineData);
    if (categories.length === 0) return [];
    const numPoints = sparklineData[categories[0]]?.length ?? 0;
    const points: Array<{ months: number }> = [];
    for (let i = 0; i < numPoints; i++) {
      let sum = 0;
      let count = 0;
      for (const cat of categories) {
        const val = sparklineData[cat]?.[i]?.months;
        if (val !== undefined) {
          sum += val;
          count++;
        }
      }
      if (count > 0) {
        points.push({ months: Math.round(sum / count) });
      }
    }
    return points;
  }, [sparklineData]);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
      <div className="border-2 border-primary/20 bg-card/40 backdrop-blur-sm rounded-lg p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
          <UsersIcon size={14} aria-hidden />
          <T>Total People Waiting</T>
        </div>
        <div className="text-2xl font-bold font-heading tracking-tight">
          {totalWaiting.toLocaleString()}
        </div>
        {irccUpdatedDate && (
          <div className="text-[10px] text-muted-foreground mt-1">
            <T>
              as of <Var>{irccUpdatedDate}</Var>
            </T>
          </div>
        )}
        {!sparklineData ? (
          <div className="mt-2">
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ) : (
          totalWaitingSparkline.length >= 2 && (
            <div className="mt-2">
              <Sparkline
                data={totalWaitingSparkline}
                label={t("Average processing time trend")}
              />
            </div>
          )
        )}
      </div>
      <div className="border border-border bg-card rounded-lg p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
          <DatabaseIcon size={14} aria-hidden />
          <T>Categories Tracked</T>
        </div>
        <div className="text-xl font-bold font-heading tracking-tight">
          {items.length}
        </div>
        {irccUpdatedDate && (
          <div className="text-[10px] text-muted-foreground mt-1">
            <T>
              as of <Var>{irccUpdatedDate}</Var>
            </T>
          </div>
        )}
      </div>
      <div className="border border-border bg-card rounded-lg p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
          <LightningIcon size={14} aria-hidden />
          <T>Fastest Processing</T>
        </div>
        <div className="text-xl font-bold font-heading tracking-tight">
          {fastestCategory
            ? formatMonths(fastestCategory.processingMonths)
            : t("N/A")}
        </div>
        {fastestCategory && (
          <div className="text-[11px] text-muted-foreground mt-0.5 truncate">
            {fastestCategory.label}
          </div>
        )}
      </div>
      <div className="border border-border bg-card rounded-lg p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
          <ClockIcon size={14} aria-hidden />
          <T>Data Snapshots</T>
        </div>
        <div className="text-xl font-bold font-heading tracking-tight">
          {hasPreviousData ? "2+" : "1"}
        </div>
        <div className="text-[10px] text-muted-foreground mt-1">
          <T>Updated every 6 hours</T>
        </div>
      </div>
    </div>
  );
}
