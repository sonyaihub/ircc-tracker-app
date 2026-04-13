import { useGT } from "gt-next";

export function formatMonths(months: number | undefined): string {
  if (months === undefined) return "N/A";
  if (months >= 120) return "10+ yrs";
  if (months >= 12) {
    const years = Math.floor(months / 12);
    const rem = months % 12;
    return rem > 0 ? `${years}y ${rem}m` : `${years}y`;
  }
  return `${months}m`;
}

export function relativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "";
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "today";
  if (diffDays === 1) return "yesterday";
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths === 1) return "1mo ago";
  return `${diffMonths}mo ago`;
}

export function useFormatMonths() {
  const t = useGT();
  return (months: number | undefined): string => {
    if (months === undefined) return t("N/A");
    if (months >= 120) return t("10+ yrs");
    if (months >= 12) {
      const years = Math.floor(months / 12);
      const rem = months % 12;
      if (rem > 0) return `${years}${t("y")} ${rem}${t("m")}`;
      return `${years}${t("y")}`;
    }
    return `${months}${t("m")}`;
  };
}

export function useRelativeTime() {
  const t = useGT();
  return (dateStr: string): string => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "";
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return t("today");
    if (diffDays === 1) return t("yesterday");
    if (diffDays < 30) return `${diffDays}${t("d ago")}`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths === 1) return t("1mo ago");
    return `${diffMonths}${t("mo ago")}`;
  };
}
