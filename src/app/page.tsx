import type { Metadata, Viewport } from "next";
import type { FunctionReturnType } from "convex/server";
import { Suspense } from "react";
import { preloadQuery, fetchQuery, fetchAction } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { HomeContent } from "./home-content";
import { JsonLdScript } from "./json-ld-script";
import { getGT } from "gt-next/server";

export async function generateMetadata(): Promise<Metadata> {
  const [data, t] = await Promise.all([
    fetchQuery(api.queries.getLatestSnapshot),
    getGT(),
  ]);

  const totalWaiting =
    data?.processingTimes.reduce(
      (sum, pt) => sum + (pt.totalPeopleCount ?? 0),
      0,
    ) ?? 0;

  const updatedDate = data?.snapshot?.irccUpdatedDate;
  const categoryCount = data?.processingTimes.length ?? 0;

  const title = t("IRCC Processing Times Tracker");
  const description =
    totalWaiting > 0
      ? `Track ${categoryCount} Canadian immigration categories. ${totalWaiting.toLocaleString()} people currently waiting. Last updated ${updatedDate ?? "recently"}.`
      : t(
          "Track Canadian immigration application processing times over time. Updated daily from IRCC data.",
        );

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: t("IRCC Tracker"),
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export default async function Home() {
  const [preloadedLatest, preloadedPrevious] = await Promise.all([
    preloadQuery(api.queries.getLatestSnapshot),
    preloadQuery(api.queries.getPreviousSnapshot),
  ]);

  return (
    <>
      <Suspense>
        <JsonLdScript />
      </Suspense>
      <HomeContent
        preloadedLatest={preloadedLatest}
        preloadedPrevious={preloadedPrevious}
      />
    </>
  );
}
