"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGT } from "gt-next";

export type SortOption =
  | "fastest"
  | "slowest"
  | "most-waiting"
  | "fewest-waiting"
  | "most-improved"
  | "most-worsened";

export function SortControls({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (value: SortOption) => void;
}) {
  const t = useGT();

  const SORT_LABELS: Record<SortOption, string> = {
    fastest: t("Fastest first"),
    slowest: t("Slowest first"),
    "most-waiting": t("Most waiting"),
    "fewest-waiting": t("Fewest waiting"),
    "most-improved": t("Most improved"),
    "most-worsened": t("Most worsened"),
  };

  return (
    <Select value={value} onValueChange={(v) => onChange(v as SortOption)}>
      <SelectTrigger className="w-[160px] h-8 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(SORT_LABELS).map(([key, label]) => (
          <SelectItem key={key} value={key}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
