import type { Child, Task, Tone } from "./types";

/* ---------------------------------------------------------------
   Dates — everything is keyed to the family's local day
   --------------------------------------------------------------- */

export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isWeekend(date: Date = new Date()): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

/* ---------------------------------------------------------------
   Time formatting
   --------------------------------------------------------------- */

/** 105 -> "1h 45m", 90 -> "1h 30m", 45 -> "45m", 120 -> "2h" */
export function formatMinutes(total: number): string {
  const mins = Math.max(0, Math.round(total));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** Compact form for tight spaces */
export function formatCompact(total: number): string {
  return formatMinutes(total);
}

/** "21:00" -> "9:00 PM" */
export function formatClock(value: string): string {
  const [hRaw, mRaw] = value.split(":");
  let h = Number(hRaw);
  const m = Number(mRaw ?? 0);
  if (!Number.isFinite(h)) h = 21;
  if (!Number.isFinite(m)) {
    /* noop */
  }
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(Number.isFinite(m) ? m : 0).padStart(2, "0")} ${suffix}`;
}

/** "21:00" -> 21 (hours as float) */
export function timeToHours(value: string): number {
  if (!value) return 21;
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h)) return 21;
  return h + (Number.isNaN(m) ? 0 : m / 60);
}

export function hoursToTime(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function greeting(date: Date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/* ---------------------------------------------------------------
   Household derivations
   --------------------------------------------------------------- */

/** Weekday limit by default; the rules panel can add a weekend override. */
export function limitFor(
  child: Child,
  rule?: { weekendEnabled?: boolean; weekendLimit?: number },
  date: Date = new Date()
): number {
  if (rule?.weekendEnabled && rule.weekendLimit && isWeekend(date)) {
    return rule.weekendLimit;
  }
  return child.dailyLimit;
}

export function earnedToday(tasks: Task[], childId: string, day: string): number {
  return tasks
    .filter((t) => t.childId === childId && t.status === "done" && t.completedDay === day)
    .reduce((sum, t) => sum + t.reward, 0);
}

export function earnedTodayAll(tasks: Task[], day: string): number {
  return tasks
    .filter((t) => t.status === "done" && t.completedDay === day)
    .reduce((sum, t) => sum + t.reward, 0);
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

/* ---------------------------------------------------------------
   Avatars
   --------------------------------------------------------------- */

export const toneStyles: Record<
  Tone,
  { bg: string; fg: string; ring: string; soft: string; dot: string }
> = {
  sky: {
    bg: "bg-[#DCEAF7]",
    fg: "text-[#265B8D]",
    ring: "ring-[#BFD8EE]",
    soft: "bg-[#EDF4FB]",
    dot: "bg-[#3B7CB8]",
  },
  gold: {
    bg: "bg-[#F3E5CB]",
    fg: "text-[#8A6121]",
    ring: "ring-[#E7D2AC]",
    soft: "bg-[#FBF4E7]",
    dot: "bg-[#D4A056]",
  },
  lavender: {
    bg: "bg-[#E6E4F4]",
    fg: "text-[#544B91]",
    ring: "ring-[#D5D1EC]",
    soft: "bg-[#F2F0FA]",
    dot: "bg-[#7A6FC0]",
  },
  moss: {
    bg: "bg-[#DFEBDF]",
    fg: "text-[#3E6A4B]",
    ring: "ring-[#CBDFCB]",
    soft: "bg-[#EFF6EF]",
    dot: "bg-[#4F7D5C]",
  },
  rose: {
    bg: "bg-[#F5E1DD]",
    fg: "text-[#9A4B43]",
    ring: "ring-[#EDCFC9]",
    soft: "bg-[#FBF0EE]",
    dot: "bg-[#B3544D]",
  },
};

export const toneOrder: Tone[] = ["sky", "gold", "lavender", "moss", "rose"];

export function nextTone(used: Tone[]): Tone {
  const available = toneOrder.find((t) => !used.includes(t));
  return available ?? toneOrder[used.length % toneOrder.length];
}
