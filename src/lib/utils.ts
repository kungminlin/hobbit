import { format } from "date-fns";

export function getDateKey(date: Date): string {
    return format(date, "yyyy-MM-dd");
}

export function getInitials(
  displayName?: string | null,
  fallback = "U"
): string {
  const trimmed = displayName?.trim();
  if (!trimmed) return fallback;

  const parts = trimmed.split(/\s+/);
  const firstInitial = Array.from(parts[0])[0] ?? "";

  if (parts.length === 1) {
    return firstInitial.toUpperCase();
  }

  const lastInitial = Array.from(parts[parts.length - 1])[0] ?? "";
  return `${firstInitial}${lastInitial}`.toUpperCase();
}
