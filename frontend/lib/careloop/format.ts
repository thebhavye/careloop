const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parts(value: string) {
  const date = new Date(value);
  return {
    day: date.getUTCDate(),
    month: MONTHS[date.getUTCMonth()],
    year: date.getUTCFullYear(),
    hours: String(date.getUTCHours()).padStart(2, "0"),
    minutes: String(date.getUTCMinutes()).padStart(2, "0"),
  };
}

export function formatDate(value: string): string {
  const { day, month, year } = parts(value);
  return `${day} ${month} ${year}`;
}

export function formatTime(value: string): string {
  const { hours, minutes } = parts(value);
  return `${hours}:${minutes}`;
}

export function formatDateTime(value: string): string {
  return `${formatDate(value)} · ${formatTime(value)}`;
}

/** Relative label measured from the fixed demo clock. */
export function formatRelative(value: string, base: string): string {
  const difference = new Date(base).getTime() - new Date(value).getTime();
  const minutes = Math.round(difference / 60_000);

  if (minutes <= 0) {
    return "just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }
  if (days < 35) {
    return `${Math.floor(days / 7)}w ago`;
  }

  return formatDate(value);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function firstName(name: string): string {
  return name.split(" ")[0] ?? name;
}
