export const DEMO_TODAY = "2026-11-16";

export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

function toUtcDate(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(toUtcDate(value));
}

export function formatDateLong(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(toUtcDate(value));
}

export function daysFromToday(value: string): number {
  const due = toUtcDate(value).getTime();
  const today = toUtcDate(DEMO_TODAY).getTime();
  return Math.round((due - today) / 86_400_000);
}

export function isDueWithin(value: string, days: number): boolean {
  const difference = daysFromToday(value);
  return difference >= 0 && difference <= days;
}

export function pluralize(
  count: number,
  singular: string,
  plural?: string,
): string {
  return `${count} ${count === 1 ? singular : (plural ?? `${singular}s`)}`;
}

export function dueLabel(value: string): string {
  const difference = daysFromToday(value);

  if (difference < 0) {
    return `Overdue by ${pluralize(Math.abs(difference), "day")}`;
  }
  if (difference === 0) {
    return "Due today";
  }
  if (difference === 1) {
    return "Due tomorrow";
  }
  return `Due in ${pluralize(difference, "day")}`;
}
