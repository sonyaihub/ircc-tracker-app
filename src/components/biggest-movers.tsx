"use client";

import { useMemo } from "react";
import { ArrowDownIcon, ArrowUpIcon, TrendUpIcon, TrendDownIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { useFormatMonths } from "@/lib/format";
import { T, Var, useGT } from "gt-next";

type ProcessingItem = {
  category: string;
  label: string;
  processingMonths?: number;
};

export function BiggestMovers({
  currentItems,
  previousByCategory,
  onCategoryClick,
}: {
  currentItems: ProcessingItem[];
  previousByCategory: Record<string, number | undefined>;
  onCategoryClick: (category: string) => void;
}) {
  const t = useGT();
  const formatMonths = useFormatMonths();

  const movers = useMemo(() => {
    const withDelta = currentItems
      .filter(
        (item) =>
          item.processingMonths !== undefined &&
          previousByCategory[item.category] !== undefined
      )
      .map((item) => ({
        ...item,
        delta: item.processingMonths! - previousByCategory[item.category]!,
      }))
      .filter((item) => item.delta !== 0);

    const improved = withDelta
      .filter((d) => d.delta < 0)
      .sort((a, b) => a.delta - b.delta)
      .slice(0, 2);

    const worsened = withDelta
      .filter((d) => d.delta > 0)
      .sort((a, b) => b.delta - a.delta)
      .slice(0, 2);

    return [...improved, ...worsened];
  }, [currentItems, previousByCategory]);

  if (movers.length === 0) return null;

  return (
    <div className="mb-10">
      <h2 className="text-lg sm:text-xl mb-4"><T>Biggest Changes</T></h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {movers.map((mover) => {
          const isImproved = mover.delta < 0;
          return (
            <div
              key={mover.category}
              className="border border-border bg-card rounded-lg p-4 flex flex-col gap-2 cursor-pointer transition-colors duration-200 hover:border-primary/30 hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => onCategoryClick(mover.category)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onCategoryClick(mover.category);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`${mover.label}: ${Math.abs(mover.delta)} ${isImproved ? t("months faster") : t("months slower")}`}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={isImproved ? "secondary" : "destructive"}
                  className="text-[10px]"
                >
                  {isImproved ? (
                    <TrendDownIcon size={12} weight="bold" aria-hidden />
                  ) : (
                    <TrendUpIcon size={12} weight="bold" aria-hidden />
                  )}
                  {isImproved ? t("Faster") : t("Slower")}
                </Badge>
                <span
                  className={`text-sm font-bold font-heading ${
                    isImproved
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {isImproved ? (
                    <ArrowDownIcon size={14} weight="bold" className="inline mr-0.5" aria-hidden />
                  ) : (
                    <ArrowUpIcon size={14} weight="bold" className="inline mr-0.5" aria-hidden />
                  )}
                  {Math.abs(mover.delta)}m
                </span>
              </div>
              <div className="text-sm font-semibold leading-tight">
                {mover.label}
              </div>
              <div className="text-xs text-muted-foreground">
                <T>Now <Var>{formatMonths(mover.processingMonths)}</Var></T>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
