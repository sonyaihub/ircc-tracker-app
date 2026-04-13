"use client";

import { useState, useMemo } from "react";
import { CategoryCard } from "@/components/category-card";
import { SortControls, type SortOption } from "@/components/sort-controls";

type CategoryItem = {
  category: string;
  label: string;
  processingTime: string;
  processingMonths?: number;
  totalPeopleWaiting: string;
  totalPeopleCount?: number;
};

export function CategoryGroup({
  group,
  title,
  description,
  items,
  previousByCategory,
  sparklineData,
  onCategoryClick,
  onSubscribeClick,
}: {
  group: string;
  title: string;
  description?: string;
  items: CategoryItem[];
  previousByCategory: Record<string, number | undefined>;
  sparklineData?: Record<string, Array<{ months: number | undefined }>>;
  onCategoryClick: (category: string) => void;
  onSubscribeClick?: (category: string) => void;
}) {
  const [sortBy, setSortBy] = useState<SortOption>("fastest");

  const sorted = useMemo(() => {
    const arr = [...items];
    switch (sortBy) {
      case "fastest":
        return arr.sort(
          (a, b) => (a.processingMonths ?? 999) - (b.processingMonths ?? 999),
        );
      case "slowest":
        return arr.sort(
          (a, b) => (b.processingMonths ?? 0) - (a.processingMonths ?? 0),
        );
      case "most-waiting":
        return arr.sort(
          (a, b) => (b.totalPeopleCount ?? 0) - (a.totalPeopleCount ?? 0),
        );
      case "fewest-waiting":
        return arr.sort(
          (a, b) => (a.totalPeopleCount ?? 0) - (b.totalPeopleCount ?? 0),
        );
      case "most-improved": {
        return arr.sort((a, b) => {
          const deltaA =
            a.processingMonths !== undefined &&
            previousByCategory[a.category] !== undefined
              ? a.processingMonths - previousByCategory[a.category]!
              : 0;
          const deltaB =
            b.processingMonths !== undefined &&
            previousByCategory[b.category] !== undefined
              ? b.processingMonths - previousByCategory[b.category]!
              : 0;
          return deltaA - deltaB;
        });
      }
      case "most-worsened": {
        return arr.sort((a, b) => {
          const deltaA =
            a.processingMonths !== undefined &&
            previousByCategory[a.category] !== undefined
              ? a.processingMonths - previousByCategory[a.category]!
              : 0;
          const deltaB =
            b.processingMonths !== undefined &&
            previousByCategory[b.category] !== undefined
              ? b.processingMonths - previousByCategory[b.category]!
              : 0;
          return deltaB - deltaA;
        });
      }
      default:
        return arr;
    }
  }, [items, sortBy, previousByCategory]);

  return (
    <section aria-labelledby={`group-${group}`}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id={`group-${group}`} className="text-lg sm:text-xl">
            {title}
          </h2>
          {description && (
            <p className="text-sm sm:text-xs text-muted-foreground mt-0.5">
              {description}
            </p>
          )}
        </div>
        <SortControls value={sortBy} onChange={setSortBy} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {sorted.map((item) => (
          <CategoryCard
            key={item.category}
            label={item.label}
            processingTime={item.processingTime}
            processingMonths={item.processingMonths}
            totalPeopleWaiting={item.totalPeopleWaiting}
            previousMonths={previousByCategory[item.category]}
            sparklineData={sparklineData?.[item.category]}
            sparklineLoading={sparklineData === undefined}
            onClick={() => onCategoryClick(item.category)}
            onSubscribe={
              onSubscribeClick
                ? () => onSubscribeClick(item.category)
                : undefined
            }
          />
        ))}
      </div>
    </section>
  );
}
