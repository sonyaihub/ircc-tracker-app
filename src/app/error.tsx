"use client";

import { useEffect } from "react";
import { WarningCircleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { ScenicLayout } from "@/components/scenic-layout";
import Link from "next/link";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ScenicLayout showBackLink>
      <main className="flex-1 flex items-start justify-center px-4 pt-16 sm:pt-24">
        <div className="w-full max-w-md text-center">
          <WarningCircleIcon
            size={48}
            className="mx-auto text-muted-foreground mb-4"
            aria-hidden
          />
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
            An unexpected error occurred. You can try again or head back to the
            main page.
          </p>
          <div className="flex items-center justify-center gap-3 mt-6">
            <Button variant="outline" onClick={() => unstable_retry()}>
              Try again
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Back to tracker</Link>
            </Button>
          </div>
        </div>
      </main>
    </ScenicLayout>
  );
}
