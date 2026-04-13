"use client";

import { useState, useMemo } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ConvexError } from "convex/values";
import { z } from "zod/v4";
import {
  BellIcon,
  CheckCircleIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, CATEGORY_GROUPS } from "../../convex/categories";
import { GROUP_META } from "@/lib/constants";
import { T, Var, useGT, useLocale } from "gt-next";

const MONTH_KEYS = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const currentYear = new Date().getFullYear();
const currentMonth = String(new Date().getMonth() + 1).padStart(2, "0");
const YEARS = Array.from({ length: 6 }, (_, i) => String(currentYear - 5 + i));

const subscribeSchema = z.object({
  email: z.email("Please enter a valid email address"),
  category: z.string().min(1, "Please select a category"),
  month: z.string().min(1, "Please select a month"),
  year: z.string().min(1, "Please select a year"),
});

// Group categories by their group for the select dropdown
function getCategoriesByGroup() {
  const groups: Record<string, Array<{ key: string; label: string }>> = {};

  for (const [key, label] of Object.entries(CATEGORY_LABELS)) {
    const group = CATEGORY_GROUPS[key] ?? "other";
    if (!groups[group]) groups[group] = [];
    groups[group].push({ key, label });
  }

  return Object.entries(groups).sort(
    ([a], [b]) => (GROUP_META[a]?.order ?? 99) - (GROUP_META[b]?.order ?? 99),
  );
}

export function SubscribeDialog({
  initialCategory,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  initialCategory?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
} = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(initialCategory ?? "");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<
    "idle" | "submitting" | "success" | "already_subscribed"
  >("idle");
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  // Sync category when dialog opens with a prepopulated category from a card
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open && initialCategory) {
      setCategory(initialCategory);
    }
  }

  const t = useGT();
  const locale = useLocale();
  const createSubscription = useMutation(api.subscriptions.createSubscription);
  const categoriesByGroup = useMemo(() => getCategoriesByGroup(), []);

  // Translate known group titles with static literals for extraction
  const groupTitleTranslations: Record<string, string> = {
    economic: t("Economic Immigration"),
    family: t("Family Sponsorship"),
    refugee: t("Refugees & Protected Persons"),
    citizenship: t("Citizenship"),
  };

  // Locale-aware month names
  const localizedMonths = useMemo(
    () =>
      MONTH_KEYS.map((m) => ({
        value: m.value,
        label: new Intl.DateTimeFormat(locale, { month: "long" }).format(
          new Date(2024, parseInt(m.value) - 1),
        ),
      })),
    [locale],
  );

  function resetForm() {
    setEmail("");
    setCategory("");
    setMonth("");
    setYear("");
    setErrors({});
    setSubmitState("idle");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const result = subscribeSchema.safeParse({ email, category, month, year });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    // Validate date is not in the future
    if (
      year > String(currentYear) ||
      (year === String(currentYear) && month > currentMonth)
    ) {
      setErrors({ month: "Date cannot be in the future" });
      return;
    }

    setSubmitState("submitting");

    try {
      const dateEnrolled = `${year}/${month}`;
      const response = await createSubscription({
        email,
        category,
        dateEnrolled,
      });

      if (response.status === "already_subscribed") {
        setSubmitState("already_subscribed");
      } else {
        setSubmitState("success");
      }
    } catch (error) {
      if (error instanceof ConvexError) {
        const data = error.data as { kind?: string; retryAfter?: number };
        if (data?.kind === "RateLimited") {
          const seconds = Math.ceil(data.retryAfter ?? 60);
          setErrors({
            email:
              seconds >= 60
                ? `Too many requests. Please try again in ${Math.ceil(seconds / 60)} minute${Math.ceil(seconds / 60) > 1 ? "s" : ""}.`
                : `Too many requests. Please try again in ${seconds} seconds.`,
          });
          setSubmitState("idle");
          return;
        }
      }
      setErrors({ email: "Something went wrong. Please try again." });
      setSubmitState("idle");
    }
  }

  function closeDialog() {
    if (isControlled) {
      controlledOnOpenChange?.(false);
    } else {
      setInternalOpen(false);
    }
    setTimeout(resetForm, 200);
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      setShowCloseConfirm(true);
    } else {
      if (isControlled) {
        controlledOnOpenChange?.(next);
      } else {
        setInternalOpen(next);
      }
    }
  }

  const showForm = submitState === "idle" || submitState === "submitting";

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        {!isControlled && (
          <DialogTrigger asChild>
            <button
              aria-label={t("Subscribe to updates")}
              className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200 cursor-pointer"
            >
              <BellIcon size={18} />
            </button>
          </DialogTrigger>
        )}
        <DialogContent>
          {showForm ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  <T>Subscribe to Updates</T>
                </DialogTitle>
                <DialogDescription>
                  <T>
                    Get notified by email when IRCC updates processing times for
                    your category.
                  </T>
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 py-2"
              >
                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="subscribe-email"
                    className="text-sm font-medium"
                  >
                    <T>Email address</T>
                  </label>
                  <input
                    id="subscribe-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex h-9 w-full rounded-4xl border border-input bg-input/30 px-3 py-2 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 placeholder:text-muted-foreground dark:hover:bg-input/50"
                  />
                  {errors.email && (
                    <p className="text-destructive text-xs">{errors.email}</p>
                  )}
                </div>

                {/* Category */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium">
                    <T>IRCC Category</T>
                  </label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("Select a category")} />
                    </SelectTrigger>
                    <SelectContent position="popper" className="max-h-72">
                      {categoriesByGroup.map(([group, categories]) => (
                        <SelectGroup key={group}>
                          <SelectLabel>
                            {groupTitleTranslations[group] ?? group}
                          </SelectLabel>
                          {categories.map((cat) => (
                            <SelectItem key={cat.key} value={cat.key}>
                              {cat.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-destructive text-xs">
                      {errors.category}
                    </p>
                  )}
                </div>

                {/* Date Enrolled */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium">
                    <T>Date Enrolled</T>
                  </label>
                  <div className="flex gap-2">
                    <Select value={month} onValueChange={setMonth}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder={t("Month")} />
                      </SelectTrigger>
                      <SelectContent position="popper" className="max-h-72">
                        {localizedMonths.map((m) => (
                          <SelectItem key={m.value} value={m.value}>
                            {m.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={year} onValueChange={setYear}>
                      <SelectTrigger className="w-28">
                        <SelectValue placeholder={t("Year")} />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {YEARS.map((y) => (
                          <SelectItem key={y} value={y}>
                            {y}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {(errors.month || errors.year) && (
                    <p className="text-destructive text-xs">
                      {errors.month || errors.year}
                    </p>
                  )}
                </div>

                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={submitState === "submitting"}
                    className="w-full"
                  >
                    {submitState === "submitting" ? (
                      <>
                        <SpinnerGapIcon size={16} className="animate-spin" />
                        <T>Subscribing...</T>
                      </>
                    ) : (
                      <T>Subscribe</T>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <CheckCircleIcon
                size={48}
                weight="fill"
                className="text-emerald-500"
              />
              <div>
                <p className="text-lg font-semibold">
                  {submitState === "already_subscribed" ? (
                    <T>Already subscribed!</T>
                  ) : (
                    <T>You&apos;re subscribed!</T>
                  )}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {submitState === "already_subscribed" ? (
                    <T>
                      You&apos;re already receiving updates for this category.
                    </T>
                  ) : (
                    <T>
                      We&apos;ll email you when processing times change for{" "}
                      <Var>{CATEGORY_LABELS[category] ?? category}</Var>.
                    </T>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={resetForm}>
                  <T>Subscribe to another</T>
                </Button>
                <Button variant="ghost" onClick={closeDialog}>
                  <T>Done</T>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={showCloseConfirm} onOpenChange={setShowCloseConfirm}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>
              <T>Close this view?</T>
            </AlertDialogTitle>
            <AlertDialogDescription>
              <T>
                Are you sure you want to close? Any unsaved info will be lost.
              </T>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <T>Cancel</T>
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowCloseConfirm(false);
                closeDialog();
              }}
            >
              <T>Close</T>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
