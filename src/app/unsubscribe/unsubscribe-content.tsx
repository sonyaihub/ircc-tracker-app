"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "../../../convex/_generated/api";
import { z } from "zod/v4";
import {
  BellSlashIcon,
  CheckCircleIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { ScenicLayout } from "@/components/scenic-layout";
import Link from "next/link";

const emailSchema = z.email("Please enter a valid email address");

export function UnsubscribeContent({
  prefillEmail,
}: {
  prefillEmail?: string;
}) {
  const [email, setEmail] = useState(prefillEmail ?? "");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "submitting" | "done">("idle");

  const unsubscribeAll = useMutation(api.subscriptions.unsubscribeAll);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const result = emailSchema.safeParse(email.trim());
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setState("submitting");

    try {
      await unsubscribeAll({ email: email.trim() });
      setState("done");
    } catch (err) {
      if (err instanceof ConvexError) {
        const data = err.data as { kind?: string; retryAfter?: number };
        if (data?.kind === "RateLimited") {
          const seconds = Math.ceil(data.retryAfter ?? 60);
          setError(
            seconds >= 60
              ? `Too many requests. Please try again in ${Math.ceil(seconds / 60)} minute${Math.ceil(seconds / 60) > 1 ? "s" : ""}.`
              : `Too many requests. Please try again in ${seconds} seconds.`,
          );
          setState("idle");
          return;
        }
      }
      setError("Something went wrong. Please try again.");
      setState("idle");
    }
  }

  return (
    <ScenicLayout showBackLink>
      <main className="flex-1 flex items-start justify-center px-4 pt-16 sm:pt-24">
        <div className="w-full max-w-md">
          {state === "done" ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <CheckCircleIcon
                size={48}
                weight="fill"
                className="text-emerald-500"
              />
              <div>
                <h1 className="text-xl font-semibold">
                  You&apos;ve been unsubscribed
                </h1>
                <p className="text-sm text-muted-foreground mt-2">
                  You won&apos;t receive any more notification emails from IRCC
                  Tracker. You can always re-subscribe from the main page.
                </p>
              </div>
              <Button asChild variant="outline" className="mt-2">
                <Link href="/">Back to tracker</Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center gap-3 text-center">
                <BellSlashIcon
                  size={40}
                  className="text-muted-foreground"
                />
                <div>
                  <h1 className="text-xl font-semibold">
                    Unsubscribe from notifications
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    This will remove you from all IRCC processing time
                    notification emails.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {!prefillEmail && (
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="unsub-email"
                      className="text-sm font-medium"
                    >
                      Email address
                    </label>
                    <input
                      id="unsub-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="flex h-9 w-full rounded-4xl border border-input bg-input/30 px-3 py-2 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 placeholder:text-muted-foreground dark:hover:bg-input/50"
                    />
                    {error && (
                      <p className="text-destructive text-xs">{error}</p>
                    )}
                  </div>
                )}

                {prefillEmail && error && (
                  <p className="text-destructive text-xs text-center">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={state === "submitting"}
                  className="w-full"
                >
                  {state === "submitting" ? (
                    <>
                      <SpinnerGapIcon size={16} className="animate-spin" />
                      Unsubscribing...
                    </>
                  ) : (
                    "Unsubscribe from all notifications"
                  )}
                </Button>
              </form>
            </div>
          )}
        </div>
      </main>
    </ScenicLayout>
  );
}
