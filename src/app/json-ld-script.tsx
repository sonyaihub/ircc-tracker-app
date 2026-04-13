import Script from "next/script";
import { getGT } from "gt-next/server";
import { preloadQuery, preloadedQueryResult } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { siteConfig } from "@/lib/site-config";

export async function JsonLdScript() {
  const [preloaded, t] = await Promise.all([
    preloadQuery(api.queries.getLatestSnapshot),
    getGT(),
  ]);

  const data = preloadedQueryResult(preloaded);
  const siteUrl = siteConfig.url;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: t("IRCC Processing Times Tracker"),
        url: siteUrl,
        description: t(
          "Track Canadian immigration application processing times published by IRCC. Updated daily with historical trends.",
        ),
      },
      {
        "@type": "WebApplication",
        name: t("IRCC Processing Times Tracker"),
        url: siteUrl,
        applicationCategory: "GovernmentService",
        operatingSystem: "All",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "CAD",
        },
      },
      ...(data?.processingTimes
        ? [
            {
              "@type": "Dataset",
              name: t("IRCC Immigration Processing Times"),
              description: t(
                "Historical processing times for Canadian immigration applications across all categories, sourced from Immigration, Refugees and Citizenship Canada.",
              ),
              url: siteUrl,
              creator: siteConfig.author.name
                ? {
                    "@type": "Person",
                    name: siteConfig.author.name,
                    ...(siteConfig.author.url && {
                      url: siteConfig.author.url,
                    }),
                  }
                : {
                    "@type": "Organization",
                    name: t("IRCC Processing Times Tracker"),
                    url: siteUrl,
                  },
              sourceOrganization: {
                "@type": "Organization",
                name: t("Immigration, Refugees and Citizenship Canada"),
                alternateName: "IRCC",
                url: "https://www.canada.ca/en/immigration-refugees-citizenship.html",
              },
              license:
                "https://open.canada.ca/en/open-government-licence-canada",
              temporalCoverage: data.snapshot?.irccUpdatedDate ?? "",
              variableMeasured: t("Processing time in months"),
            },
          ]
        : []),
      {
        "@type": "Organization",
        name: t("IRCC Processing Times Tracker"),
        url: siteUrl,
        description: t(
          "A free tool that tracks Canadian immigration application processing times published by IRCC, with historical trends and email alerts.",
        ),
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: t("What are IRCC processing times?"),
            acceptedAnswer: {
              "@type": "Answer",
              text: t(
                "IRCC processing times indicate how long Immigration, Refugees and Citizenship Canada takes to process different types of immigration applications, including Express Entry, family sponsorship, citizenship, work permits, and study permits. Times are measured in months from application submission to final decision.",
              ),
            },
          },
          {
            "@type": "Question",
            name: t("How often are IRCC processing times updated?"),
            acceptedAnswer: {
              "@type": "Answer",
              text: t(
                "IRCC updates official processing times approximately once per month. This tracker fetches the latest data daily from the Government of Canada to detect changes as soon as they are published.",
              ),
            },
          },
          {
            "@type": "Question",
            name: t(
              "What immigration categories does IRCC Tracker cover?",
            ),
            acceptedAnswer: {
              "@type": "Answer",
              text: t(
                "IRCC Tracker covers all major immigration categories including Express Entry (Federal Skilled Worker, Canadian Experience Class, Federal Skilled Trades), Provincial Nominee Program, Family Sponsorship (spousal and parents/grandparents), Citizenship grants, Refugees and Protected Persons, Work Permits, and Study Permits.",
              ),
            },
          },
          {
            "@type": "Question",
            name: t(
              "Where does the IRCC processing time data come from?",
            ),
            acceptedAnswer: {
              "@type": "Answer",
              text: t(
                "All processing time data is sourced directly from Immigration, Refugees and Citizenship Canada (IRCC) via the official Government of Canada data feed. The tracker does not estimate or modify the data in any way.",
              ),
            },
          },
        ],
      },
    ],
  };

  return (
    <Script
      id="ircc-json-ld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
