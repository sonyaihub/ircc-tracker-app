import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardAction, CardContent } from "@/components/ui/card";

function SkeletonCategoryCard() {
  return (
    <Card size="sm">
      <CardHeader>
        <Skeleton className="h-4 w-3/4" />
        <CardAction>
          <Skeleton className="h-5 w-16 rounded-full" />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}

function SkeletonGroup({ count }: { count: number }) {
  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3.5 w-72 mt-1" />
        </div>
        <Skeleton className="h-8 w-32 rounded-md" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {Array.from({ length: count }, (_, i) => (
          <SkeletonCategoryCard key={i} />
        ))}
      </div>
    </section>
  );
}

/** Skeleton for the main content area (KPI + Movers + Category groups). */
export function PageContentSkeleton() {
  return (
    <>
      {/* KPI cards — 4 cards matching real layout */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {/* Total People Waiting — primary card with sparkline */}
        <div className="border-2 border-primary/20 bg-card/40 backdrop-blur-sm rounded-lg p-4">
          <Skeleton className="h-3 w-28 mb-1" />
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-2.5 w-32 mt-1" />
          <Skeleton className="h-10 w-full rounded-lg mt-2" />
        </div>
        {/* Categories Tracked */}
        <div className="border border-border bg-card rounded-lg p-4">
          <Skeleton className="h-3 w-24 mb-1" />
          <Skeleton className="h-6 w-10" />
          <Skeleton className="h-2.5 w-28 mt-1" />
        </div>
        {/* Fastest Processing */}
        <div className="border border-border bg-card rounded-lg p-4">
          <Skeleton className="h-3 w-28 mb-1" />
          <Skeleton className="h-6 w-10" />
          <Skeleton className="h-2.5 w-32 mt-0.5" />
        </div>
        {/* Data Snapshots */}
        <div className="border border-border bg-card rounded-lg p-4">
          <Skeleton className="h-3 w-24 mb-1" />
          <Skeleton className="h-6 w-8" />
          <Skeleton className="h-2.5 w-28 mt-1" />
        </div>
      </div>

      {/* Biggest Changes — 4 mover cards */}
      <div className="mb-10">
        <Skeleton className="h-6 w-40 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="border border-border bg-card rounded-lg p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-10" />
              </div>
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
      </div>

      {/* Category groups — exact counts: 9, 9, 8, 2 */}
      <div className="space-y-10">
        <SkeletonGroup count={9} />
        <SkeletonGroup count={9} />
        <SkeletonGroup count={8} />
        <SkeletonGroup count={2} />
      </div>
    </>
  );
}