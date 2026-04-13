"use client";

import { useState, useMemo } from "react";
import { usePreloadedQuery } from "convex/react";
import type { Preloaded } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  CalendarBlankIcon,
  ClockIcon,
  GithubLogoIcon,
} from "@phosphor-icons/react";
import { Skeleton } from "@/components/ui/skeleton";
import { PageContentSkeleton } from "@/components/page-skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { SubscribeDialog } from "@/components/subscribe-dialog";
import { KpiCards } from "@/components/kpi-cards";
import { BiggestMovers } from "@/components/biggest-movers";
import { CategoryGroup } from "@/components/category-group";
import { CategoryDetailDialog } from "@/components/category-detail-dialog";
import { GROUP_META } from "@/lib/constants";
import { useRelativeTime } from "@/lib/format";
import { T, LocaleSelector, useGT } from "gt-next";
import Link from "next/link";
import { ScenicLayout } from "@/components/scenic-layout";
import { siteConfig } from "@/lib/site-config";

export function HomeContent({
  preloadedLatest,
  preloadedPrevious,
}: {
  preloadedLatest: Preloaded<typeof api.queries.getLatestSnapshot>;
  preloadedPrevious: Preloaded<typeof api.queries.getPreviousSnapshot>;
}) {
  const latestData = usePreloadedQuery(preloadedLatest);
  const previousData = usePreloadedQuery(preloadedPrevious);
  const sparklineData = useQuery(api.queries.getAllCategorySparklines);

  const t = useGT();
  const relativeTime = useRelativeTime();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [subscribeCategory, setSubscribeCategory] = useState<string | null>(
    null,
  );

  // Translate known GROUP_META strings with static literals for extraction
  const groupTranslations: Record<
    string,
    { title: string; description: string }
  > = {
    economic: {
      title: t("Economic Immigration"),
      description: t("Skilled workers, entrepreneurs, and provincial nominees"),
    },
    family: {
      title: t("Family Sponsorship"),
      description: t("Spousal, parents, grandparents, and dependants"),
    },
    refugee: {
      title: t("Refugees & Protected Persons"),
      description: t("Government and private sponsorship, humanitarian cases"),
    },
    citizenship: {
      title: t("Citizenship"),
      description: t("Grants and proofs of citizenship"),
    },
  };

  const isLoading = latestData === undefined;
  const isEmpty = latestData === null;

  // Build a lookup for previous months by category
  const previousByCategory = useMemo(() => {
    const map: Record<string, number | undefined> = {};
    if (previousData?.processingTimes) {
      for (const pt of previousData.processingTimes) {
        map[pt.category] = pt.processingMonths;
      }
    }
    return map;
  }, [previousData]);

  // Group processing times by their group
  const sortedGroups = useMemo(() => {
    const grouped: Record<
      string,
      Array<{
        category: string;
        label: string;
        processingTime: string;
        processingMonths?: number;
        totalPeopleWaiting: string;
        totalPeopleCount?: number;
      }>
    > = {};

    if (latestData?.processingTimes) {
      for (const pt of latestData.processingTimes) {
        if (!grouped[pt.group]) grouped[pt.group] = [];
        grouped[pt.group].push(pt);
      }
    }

    return Object.entries(grouped).sort(
      ([a], [b]) => (GROUP_META[a]?.order ?? 99) - (GROUP_META[b]?.order ?? 99),
    );
  }, [latestData]);

  const allTimes = latestData?.processingTimes ?? [];

  // Find label for the selected category
  const selectedLabel = selectedCategory
    ? (allTimes.find((t) => t.category === selectedCategory)?.label ?? null)
    : null;

  return (
    <ScenicLayout>
      {/* Skip to content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-md focus:text-sm focus:font-medium"
      >
        <T>Skip to content</T>
      </a>

      <main
        id="main-content"
        className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 pb-8"
        aria-live="polite"
      >
        {/* Control pill — aligned with content */}
        <nav aria-label="Site controls" className="flex justify-end mb-4">
          <div className="flex items-center gap-2 bg-card/60 backdrop-blur-xl rounded-full px-3 py-1.5 ring-1 ring-foreground/10">
            <SubscribeDialog />
            <LocaleSelector />
            <ThemeToggle />
          </div>
        </nav>

        {/* Hero title */}
        <div className="mb-10">
          <h1 className="text-2xl sm:text-3xl">
            <T>IRCC Processing Times</T>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            <T>Immigration, Refugees and Citizenship Canada</T>
          </p>
          {latestData?.snapshot ? (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
              <CalendarBlankIcon size={14} aria-hidden />
              <span>
                {latestData.snapshot.irccUpdatedDate}
                {(() => {
                  const rel = relativeTime(latestData.snapshot.irccUpdatedDate);
                  return rel ? ` (${rel})` : "";
                })()}
              </span>
            </div>
          ) : isLoading ? (
            <Skeleton className="h-3.5 w-48 mt-2" />
          ) : null}
        </div>
        {/* Empty state */}
        {isEmpty && (
          <div className="text-center py-20">
            <ClockIcon
              size={48}
              className="mx-auto text-muted-foreground mb-4"
              aria-hidden
            />
            <h2 className="text-xl mb-2">
              <T>No data yet</T>
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              <T>
                Processing times will appear here once data is available.
                Updates are fetched daily from IRCC.
              </T>
            </p>
          </div>
        )}

        {/* Loading fallback — mirrors loading.tsx so no flash on hydration */}
        {isLoading && <PageContentSkeleton />}

        {/* Data loaded */}
        {latestData && !isEmpty && (
          <>
            {/* KPI cards */}
            <KpiCards
              items={allTimes}
              hasPreviousData={
                previousData !== null && previousData !== undefined
              }
              irccUpdatedDate={latestData.snapshot.irccUpdatedDate}
              sparklineData={sparklineData ?? undefined}
            />

            {/* Biggest Movers */}
            <BiggestMovers
              currentItems={allTimes}
              previousByCategory={previousByCategory}
              onCategoryClick={setSelectedCategory}
            />

            {/* Category groups */}
            <div className="space-y-10">
              {sortedGroups.map(([group, items]) => {
                const translated = groupTranslations[group];
                return (
                  <CategoryGroup
                    key={group}
                    group={group}
                    title={translated?.title ?? group}
                    description={translated?.description}
                    items={items}
                    previousByCategory={previousByCategory}
                    sparklineData={sparklineData ?? undefined}
                    onCategoryClick={setSelectedCategory}
                    onSubscribeClick={setSubscribeCategory}
                  />
                );
              })}
            </div>
          </>
        )}
        {/* Inline footer */}
        <footer className="mt-16 pt-8 border-t border-border/20">
          <div className="flex flex-col sm:flex-row sm:justify-between gap-4 mb-4">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs text-muted-foreground">
                <T>
                  Data sourced from IRCC (Immigration, Refugees and Citizenship
                  Canada). Processing times are rolling estimates based on
                  recent case completions and current inventory. Times can
                  change week to week.
                </T>
              </p>
              <p className="text-xs text-muted-foreground">
                <T>
                  This tracker fetches official IRCC data every 6 hours. IRCC
                  updates their data monthly for permanent residence and weekly
                  for temporary residence.
                </T>
              </p>
            </div>
            <nav aria-label="Useful links" className="shrink-0">
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <li>
                  <a
                    href="https://www.canada.ca/en/immigration-refugees-citizenship/services/application/check-processing-times.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors"
                  >
                    <T>Official IRCC Times</T>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.canada.ca/en/immigration-refugees-citizenship.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors"
                  >
                    <T>IRCC Homepage</T>
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/sonyaihub/ircc-tracker-app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors"
                  >
                    <T>Open source</T>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
          <p className="text-[11px] text-muted-foreground/80">
            <T>
              Not affiliated with the Government of Canada. For official
              information, visit{" "}
              <a
                href="https://www.canada.ca"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-muted-foreground transition-colors"
              >
                canada.ca
              </a>
              .
            </T>
          </p>
          {siteConfig.author.name && siteConfig.author.url && (
            <div className="flex items-center gap-3 mt-3 pb-6 text-[11px] text-muted-foreground/70">
              <span>Made with ☕ and claude by {siteConfig.author.name}</span>
              <span aria-hidden>·</span>
              <Link
                href={siteConfig.author.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-muted-foreground transition-colors"
                aria-label="GitHub"
              >
                <GithubLogoIcon size={14} />
              </Link>
            </div>
          )}
        </footer>
      </main>

      {/* Category Detail Dialog */}
      <CategoryDetailDialog
        category={selectedCategory}
        label={selectedLabel}
        open={selectedCategory !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedCategory(null);
        }}
        onSubscribe={(cat) => {
          setSelectedCategory(null);
          setSubscribeCategory(cat);
        }}
      />

      {/* Subscribe Dialog (opened from card bell icon) */}
      <SubscribeDialog
        initialCategory={subscribeCategory ?? undefined}
        open={subscribeCategory !== null}
        onOpenChange={(open) => {
          if (!open) setSubscribeCategory(null);
        }}
      />
    </ScenicLayout>
  );
}
