"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ClockIcon,
  UsersIcon,
  MinusIcon,
  BellIcon,
} from "@phosphor-icons/react";
import { Card, CardHeader, CardAction, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormatMonths } from "@/lib/format";
import { Sparkline } from "@/components/sparkline";
import { T, Var, useGT } from "gt-next";

function TrendIndicator({
  current,
  previous,
}: {
  current: number | undefined;
  previous: number | undefined;
}) {
  if (current === undefined || previous === undefined) {
    return (
      <Badge variant="outline">
        <MinusIcon size={12} aria-hidden />
        <T>no data</T>
      </Badge>
    );
  }
  if (current < previous) {
    return (
      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800">
        <ArrowDownIcon size={12} weight="bold" aria-hidden />
        <T><Var>{previous - current}</Var>m faster</T>
      </Badge>
    );
  }
  if (current > previous) {
    return (
      <Badge variant="destructive">
        <ArrowUpIcon size={12} weight="bold" aria-hidden />
        <T><Var>{current - previous}</Var>m slower</T>
      </Badge>
    );
  }
  return (
    <Badge variant="secondary">
      <MinusIcon size={12} aria-hidden />
      <T>unchanged</T>
    </Badge>
  );
}

export function CategoryCard({
  label,
  processingTime,
  processingMonths,
  totalPeopleWaiting,
  previousMonths,
  sparklineData,
  sparklineLoading,
  onClick,
  onSubscribe,
}: {
  label: string;
  processingTime: string;
  processingMonths: number | undefined;
  totalPeopleWaiting: string;
  previousMonths: number | undefined;
  sparklineData?: Array<{ months: number | undefined }>;
  sparklineLoading?: boolean;
  onClick?: () => void;
  onSubscribe?: () => void;
}) {
  const t = useGT();
  const formatMonths = useFormatMonths();

  const peopleMatch = totalPeopleWaiting.match(/([\d,]+)/);
  const peopleStr = peopleMatch ? peopleMatch[1] : "?";

  return (
    <Card
      size="sm"
      className="transition-colors duration-200 hover:ring-primary/30 hover:bg-accent/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${label}: ${formatMonths(processingMonths)} ${t("processing time")}, ${peopleStr} ${t("people waiting. Click for details.")}`}
    >
      <CardHeader>
        <h3 className="text-sm font-semibold leading-tight">{label}</h3>
        <CardAction>
          <TrendIndicator current={processingMonths} previous={previousMonths} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 mt-auto">
        <div className="flex items-baseline gap-1.5">
          <ClockIcon
            size={16}
            className="text-muted-foreground shrink-0 mt-0.5"
            aria-hidden
          />
          <span className="text-2xl font-bold font-heading tracking-tight">
            {formatMonths(processingMonths)}
          </span>
          {processingMonths !== undefined && (
            <span className="text-xs text-muted-foreground ml-1">
              {processingTime.toLowerCase().startsWith("about") ? t("approx") : ""}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <UsersIcon size={14} className="shrink-0" aria-hidden />
            <span><T><Var>{peopleStr}</Var> waiting</T></span>
          </div>
          {onSubscribe && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSubscribe();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                }
              }}
              aria-label={t("Subscribe to {label} updates", { label })}
              className="p-1 rounded-md text-muted-foreground/50 hover:text-foreground hover:bg-muted transition-colors duration-200 cursor-pointer"
            >
              <BellIcon size={14} />
            </button>
          )}
        </div>
        {sparklineLoading && !sparklineData ? (
          <Skeleton className="h-10 w-full rounded-lg" />
        ) : (
          sparklineData && sparklineData.length >= 2 && (
            <Sparkline data={sparklineData} label={label} />
          )
        )}
      </CardContent>
    </Card>
  );
}
