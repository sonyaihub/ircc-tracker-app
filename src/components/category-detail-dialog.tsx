"use client";

import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  TimeRangeToggle,
  type TimeRange,
} from "@/components/time-range-toggle";
import { useFormatMonths } from "@/lib/format";
import { useReducedMotion } from "@/lib/hooks";
import {
  ArrowUpIcon,
  ArrowDownIcon,
  ClockIcon,
  ChartLineUpIcon,
  BellIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { T, Var, useGT } from "gt-next";

const processingChartConfig = {
  months: {
    label: "Processing Time (months)",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const peopleChartConfig = {
  count: {
    label: "People Ahead",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function filterByTimeRange<T extends { fetchedAt: number }>(
  data: T[],
  range: TimeRange,
): T[] {
  if (range === "all") return data;
  const now = Date.now();
  const ms: Record<string, number> = {
    "3m": 90 * 24 * 60 * 60 * 1000,
    "6m": 180 * 24 * 60 * 60 * 1000,
    "1y": 365 * 24 * 60 * 60 * 1000,
  };
  const cutoff = now - ms[range];
  return data.filter((d) => d.fetchedAt >= cutoff);
}

function parsePeopleAheadCount(str: string): number {
  if (str.includes("Less than 100")) return 50;
  const match = str.match(/([\d,]+)/);
  if (!match) return 0;
  return parseInt(match[1].replace(/,/g, ""), 10);
}

export function CategoryDetailDialog({
  category,
  label,
  open,
  onOpenChange,
  onSubscribe,
}: {
  category: string | null;
  label: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubscribe?: (category: string) => void;
}) {
  const t = useGT();
  const formatMonths = useFormatMonths();
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const reducedMotion = useReducedMotion();

  const detail = useQuery(
    api.queries.getCategoryDetail,
    category ? { category } : "skip",
  );

  const filteredHistory = useMemo(() => {
    if (!detail?.history) return [];
    return filterByTimeRange(detail.history, timeRange);
  }, [detail, timeRange]);

  const chartData = useMemo(
    () =>
      filteredHistory.map((h) => ({
        date: h.irccUpdatedDate,
        months: h.processingMonths ?? 0,
      })),
    [filteredHistory],
  );

  const peopleAheadData = useMemo(() => {
    if (!detail?.peopleAhead) return [];
    return Object.entries(detail.peopleAhead)
      .map(([month, status]) => ({
        month,
        count: parsePeopleAheadCount(status),
        status,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-24); // Show last 24 months
  }, [detail]);

  const latest = filteredHistory[filteredHistory.length - 1];
  const earliest = filteredHistory[0];
  const trendDelta =
    latest?.processingMonths !== undefined &&
    earliest?.processingMonths !== undefined
      ? latest.processingMonths - earliest.processingMonths
      : undefined;

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            setShowCloseConfirm(true);
          } else {
            onOpenChange(next);
          }
        }}
      >
        <DialogContent className="sm:max-w-2xl max-h-[85vh] sm:max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{label ?? <T>Category Details</T>}</DialogTitle>
            <DialogDescription>
              <T>Historical processing times and queue data from IRCC</T>
            </DialogDescription>
            {onSubscribe && category && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 self-start"
                onClick={() => onSubscribe(category)}
              >
                <BellIcon size={14} />
                <T>Subscribe</T>
              </Button>
            )}
          </DialogHeader>

          {!detail ? (
            <div className="space-y-4 sm:space-y-6">
              {/* Stats row skeleton */}
              <div className="grid grid-cols-3 gap-3">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="border border-border rounded-lg p-3 text-center"
                  >
                    <Skeleton className="h-3 w-12 mx-auto mb-1" />
                    <Skeleton className="h-6 w-16 mx-auto" />
                  </div>
                ))}
              </div>
              {/* Trend summary skeleton */}
              <Skeleton className="h-4 w-3/4" />
              {/* Chart skeleton */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-8 w-48 rounded-md" />
                </div>
                <Skeleton className="h-44 sm:h-56 w-full rounded-lg" />
              </div>
              {/* People ahead chart skeleton */}
              <div>
                <Skeleton className="h-4 w-56 mb-3" />
                <Skeleton className="h-36 sm:h-48 w-full rounded-lg" />
              </div>
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="border border-border rounded-lg p-3 text-center">
                  <div className="text-xs text-muted-foreground mb-1">
                    <T>Current</T>
                  </div>
                  <div className="text-lg font-bold font-heading">
                    {formatMonths(latest?.processingMonths)}
                  </div>
                </div>
                <div className="border border-border rounded-lg p-3 text-center">
                  <div className="text-xs text-muted-foreground mb-1">
                    <T>All-Time Low</T>
                  </div>
                  <div className="text-lg font-bold font-heading text-emerald-600 dark:text-emerald-400">
                    {formatMonths(detail.allTimeLow)}
                  </div>
                </div>
                <div className="border border-border rounded-lg p-3 text-center">
                  <div className="text-xs text-muted-foreground mb-1">
                    <T>All-Time High</T>
                  </div>
                  <div className="text-lg font-bold font-heading text-red-600 dark:text-red-400">
                    {formatMonths(detail.allTimeHigh)}
                  </div>
                </div>
              </div>

              {/* Trend summary */}
              {trendDelta !== undefined && trendDelta !== 0 && (
                <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                  <ChartLineUpIcon size={16} aria-hidden />
                  {trendDelta < 0 ? (
                    <T>
                      Processing time has{" "}
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium inline-flex items-center gap-0.5">
                        <ArrowDownIcon size={14} weight="bold" aria-hidden />
                        decreased by <Var>{Math.abs(trendDelta)}</Var> months
                      </span>{" "}
                      over this period.
                    </T>
                  ) : (
                    <T>
                      Processing time has{" "}
                      <span className="text-red-600 dark:text-red-400 font-medium inline-flex items-center gap-0.5">
                        <ArrowUpIcon size={14} weight="bold" aria-hidden />
                        increased by <Var>{trendDelta}</Var> months
                      </span>{" "}
                      over this period.
                    </T>
                  )}
                </p>
              )}

              {/* Time range + chart */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold flex items-center gap-1.5">
                    <ClockIcon size={16} aria-hidden />
                    <T>Processing Time History</T>
                  </h3>
                  <TimeRangeToggle value={timeRange} onChange={setTimeRange} />
                </div>
                <div
                  role="img"
                  aria-label={`${t("Processing time chart for")} ${label}: ${t("currently")} ${formatMonths(latest?.processingMonths)}`}
                >
                  <ChartContainer
                    config={processingChartConfig}
                    className="h-44 sm:h-56 w-full aspect-auto!"
                  >
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient
                          id="detailFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="var(--color-months)"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="100%"
                            stopColor="var(--color-months)"
                            stopOpacity={0.05}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val: string) => {
                          const parts = val.split(" ");
                          return parts.length >= 2
                            ? `${parts[0].slice(0, 3)} ${parts[parts.length - 1]}`
                            : val;
                        }}
                        fontSize={11}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val: number) => `${val}m`}
                        fontSize={11}
                        width={40}
                      />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            formatter={(value) => (
                              <div className="flex flex-1 justify-between items-center">
                                <span className="text-muted-foreground">
                                  {t("Processing Time")}
                                </span>
                                <span className="font-mono font-medium text-foreground tabular-nums ml-2">
                                  {value} {t("months")}
                                </span>
                              </div>
                            )}
                          />
                        }
                      />
                      <Area
                        type="monotone"
                        dataKey="months"
                        stroke="var(--color-months)"
                        strokeWidth={2}
                        fill="url(#detailFill)"
                        isAnimationActive={!reducedMotion}
                        animationDuration={600}
                      />
                    </AreaChart>
                  </ChartContainer>
                </div>
                {/* Hidden data table for screen readers */}
                <table className="sr-only">
                  <caption>
                    <T>
                      Processing time history for <Var>{label}</Var>
                    </T>
                  </caption>
                  <thead>
                    <tr>
                      <th>
                        <T>Date</T>
                      </th>
                      <th>
                        <T>Processing Time (months)</T>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.map((row) => (
                      <tr key={row.date}>
                        <td>{row.date}</td>
                        <td>{row.months}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* People ahead chart */}
              {peopleAheadData.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-3">
                    <T>People Ahead by Application Month</T>
                  </h3>
                  <div
                    role="img"
                    aria-label={`${t("Bar chart showing people ahead of you by application month for")} ${label}`}
                  >
                    <ChartContainer
                      config={peopleChartConfig}
                      className="h-36 sm:h-48 w-full aspect-auto!"
                    >
                      <BarChart data={peopleAheadData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="month"
                          tickLine={false}
                          axisLine={false}
                          fontSize={10}
                          tickFormatter={(val: string) => {
                            const [year, month] = val.split("/");
                            return `${month}/${year.slice(2)}`;
                          }}
                          interval="preserveStartEnd"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(val: number) =>
                            val >= 1000
                              ? `${(val / 1000).toFixed(0)}k`
                              : `${val}`
                          }
                          fontSize={11}
                          width={35}
                        />
                        <ChartTooltip
                          content={
                            <ChartTooltipContent
                              formatter={(value) => (
                                <div className="flex flex-1 justify-between items-center">
                                  <span className="text-muted-foreground">
                                    {t("Ahead of you")}
                                  </span>
                                  <span className="font-mono font-medium text-foreground tabular-nums ml-2">
                                    {Number(value).toLocaleString()}{" "}
                                    {t("people")}
                                  </span>
                                </div>
                              )}
                            />
                          }
                        />
                        <Bar
                          dataKey="count"
                          fill="var(--color-count)"
                          radius={[3, 3, 0, 0]}
                          isAnimationActive={!reducedMotion}
                          animationDuration={600}
                        />
                      </BarChart>
                    </ChartContainer>
                  </div>
                  <table className="sr-only">
                    <caption>
                      <T>
                        People ahead by application month for <Var>{label}</Var>
                      </T>
                    </caption>
                    <thead>
                      <tr>
                        <th>
                          <T>Month</T>
                        </th>
                        <th>
                          <T>People Ahead</T>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {peopleAheadData.map((row) => (
                        <tr key={row.month}>
                          <td>{row.month}</td>
                          <td>{row.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={showCloseConfirm} onOpenChange={setShowCloseConfirm}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>
              <T>Close this view?</T>
            </AlertDialogTitle>
            <AlertDialogDescription>
              <T>Are you sure you want to close the details view?</T>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <T>Cancel</T>
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowCloseConfirm(false);
                onOpenChange(false);
              }}
            >
              <T>Close</T>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
