import type { Metadata } from "next";
import Script from "next/script";
import { Manrope, DM_Sans, Fira_Code, Roboto } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ConvexClientProvider } from "@/components/convex-provider";
import { GTProvider } from "gt-next";
import { getLocale, getGT } from "gt-next/server";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { siteConfig } from "@/lib/site-config";

const roboto = Roboto({ subsets: ["latin"], variable: "--font-sans" });

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-manrope",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-fira-code",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getGT();

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: t("IRCC Processing Times Tracker"),
      template: `%s | ${t("IRCC Processing Times")}`,
    },
    description: t(
      "Track IRCC processing times for Canadian immigration, PR, work permits, citizenship, and family sponsorship. Updated daily with historical trends and comparisons.",
    ),
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    },
    alternates: {
      canonical: "/",
      types: {
        "text/plain": "/llms.txt",
      },
    },
    openGraph: {
      title: t("IRCC Processing Times Tracker"),
      description: t(
        "Track IRCC processing times for Canadian immigration, PR, work permits, citizenship, and family sponsorship. Updated daily with historical trends.",
      ),
      type: "website",
      siteName: t("IRCC Processing Times Tracker"),
    },
    twitter: {
      card: "summary_large_image",
      title: t("IRCC Processing Times Tracker"),
      description: t(
        "Track IRCC processing times for Canadian immigration. Updated daily with historical trends.",
      ),
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        "h-full antialiased",
        manrope.variable,
        dmSans.variable,
        firaCode.variable,
        "font-sans",
        roboto.variable,
      )}
    >
      <head>
        {process.env.NODE_ENV === "development" && (
          <Script
            src="//unpkg.com/react-scan/dist/auto.global.js"
            crossOrigin="anonymous"
            strategy="beforeInteractive"
          />
        )}
      </head>
      <body className="min-h-full flex flex-col">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme:dark)").matches))document.documentElement.classList.add("dark")}catch(e){}})()`,
          }}
        />
        <GTProvider>
          <ConvexClientProvider>
            {children}
            <Analytics />
            <SpeedInsights />
          </ConvexClientProvider>
        </GTProvider>
      </body>
    </html>
  );
}
