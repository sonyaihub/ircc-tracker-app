"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { siteConfig } from "@/lib/site-config";

export function ScenicLayout({
  children,
  showBackLink = false,
}: {
  children: React.ReactNode;
  showBackLink?: boolean;
}) {
  return (
    <div className="min-h-screen flex flex-col relative scenic-bg">
      {/* Scenic background (optional — falls back to solid color) */}
      {siteConfig.heroImageUrl && (
        <div className="fixed inset-0 -z-20" aria-hidden="true">
          <Image
            src={siteConfig.heroImageUrl}
            alt=""
            fill
            priority
            placeholder="blur"
            blurDataURL="data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAACQAwCdASoUAA4APzmGuVOvKSWisAgB4CcJYwC/OCHfyGVJ+uEAAP6uJKcjruSnj0GgkRVlicAdHxO2JbJzGCHAAAA="
            data-loaded="false"
            onLoad={(e) => e.currentTarget.setAttribute("data-loaded", "true")}
            className="object-cover object-center transition-all duration-700 data-[loaded=false]:scale-105 data-[loaded=false]:blur-sm"
            sizes="100vw"
          />
        </div>
      )}
      <div
        className="fixed inset-0 -z-10 bg-background/75 dark:bg-background/70"
        aria-hidden="true"
      />

      {showBackLink && (
        <header className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeftIcon size={14} />
            Back to tracker
          </Link>
        </header>
      )}

      {children}
    </div>
  );
}
