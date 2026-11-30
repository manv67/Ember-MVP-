import type { AppState, Child, Task, TimeRule, Tone } from "./types";

/* ---------------------------------------------------------------
   Limits — one source of truth, shared by forms and the store
   --------------------------------------------------------------- */

export const LIMITS = {
  childName: 30,
  taskName: 80,
  parentName: 60,
  email: 120,
  ageMin: 1,
  ageMax: 18,
  /** daily / weekend screen-time limits, in minutes */
  minutesMin: 30,
  minutesMax: 480,
  rewardMin: 5,
  rewardMax: 240,
} as const;

/* ---------------------------------------------------------------
   Small helpers
   --------------------------------------------------------------- */

/** Trim, collapse runs of whitespace, and strip control characters. */
export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/** A real number inside a range; falls back to `fallback`. */
export function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/** Screen-time minutes: 30 → 480, snapped to a 15-minute step. */
export function clampMinutes(value: unknown, fallback = 120): number {
  const clamped = clampNumber(value, LIMITS.minutesMin, LIMITS.minutesMax, fallback);
  const snapped = Math.round(clamped / 15) * 15;
  return clampNumber(snapped, LIMITS.minutesMin, LIMITS.minutesMax, fallback);
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
export function cleanTime(value: unknown, fallback = "21:00"): string {
  return typeof value === "string" && TIME_RE.test(value) ? value : fallback;
}

const TONES: Tone[] = ["sky", "gold", "lavender", "moss", "rose"];
export function cleanTone(value: unknown): Tone {
  return TONES.includes(value as Tone) ? (value as Tone) : "sky";
}

/* ---------------------------------------------------------------
   Field-level validators — return an error message, or null
   --------------------------------------------------------------- */

export function validateChildName(raw: string, others: Child[] = [], currentId?: string): string | null {
  const name = cleanText(raw, LIMITS.childName + 1);
  if (!name) return "Please enter a name.";
  if (name.length > LIMITS.childName) {
    return `Names can be up to ${LIMITS.childName} characters.`;
  }
  if (name.length < 2) return "Please use at least 2 letters.";
  const clash = others.some(
    (c) => c.id !== currentId && c.name.toLowerCase() === name.toLowerCase()
  );
  if (clash) return "There's already a child with that name.";
  return null;
}

export function validateTaskName(raw: string): string | null {
  const title = cleanText(raw, LIMITS.taskName + 1);
  if (!title) return "Please give the task a name.";
  if (title.length > LIMITS.taskName) {
    return `Task names can be up to ${LIMITS.taskName} characters.`;
  }
  return null;
}

export function validateParentName(raw: string): string | null {
  const name = cleanText(raw, LIMITS.parentName + 1);
  if (!name) return "Please enter your name.";
  if (name.length > LIMITS.parentName) {
    return `Names can be up to ${LIMITS.parentName} characters.`;
  }
  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) return "Please enter an email address.";
  if (email.length > LIMITS.email) return "That email address is too long.";
  if (!EMAIL_RE.test(email)) return "Please enter a valid email address.";
  return null;
}

/* ---------------------------------------------------------------
   Sanitisers — localStorage is untrusted input
   --------------------------------------------------------------- */

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

export function sanitizeChild(value: unknown, index: number): Child | null {
  const raw = asRecord(value);
  const name = cleanText(raw.name, LIMITS.childName);
  if (!name) return null;
  const id =
    typeof raw.id === "string" && raw.id.trim() ? raw.id.trim().slice(0, 80) : `child-${index}-${Date.now()}`;
  return {
    id,
    name,
    age: clampNumber(raw.age, LIMITS.ageMin, LIMITS.ageMax, 10),
    dailyLimit: clampMinutes(raw.dailyLimit, 120),
    tone: cleanTone(raw.tone),
  };
}

export function sanitizeTask(value: unknown, index: number, childIds: Set<string>): Task | null {
  const raw = asRecord(value);
  const title = cleanText(raw.title, LIMITS.taskName);
  const childId = typeof raw.childId === "string" ? raw.childId : "";
  if (!title || !childIds.has(childId)) return null;
  const status =
    raw.status === "pending" || raw.status === "done" || raw.status === "denied"
      ? raw.status
      : "todo";
  const day = /^\d{4}-\d{2}-\d{2}$/;
  return {
    id:
      typeof raw.id === "string" && raw.id.trim()
        ? raw.id.trim().slice(0, 80)
        : `task-${index}-${Date.now()}`,
    childId,
    title,
    reward: clampNumber(raw.reward, LIMITS.rewardMin, LIMITS.rewardMax, 15),
    status,
    createdDay: typeof raw.createdDay === "string" && day.test(raw.createdDay) ? raw.createdDay : "",
    completedDay:
      status === "done" && typeof raw.completedDay === "string" && day.test(raw.completedDay)
        ? raw.completedDay
        : null,
    createdAt: clampNumber(raw.createdAt, 0, Number.MAX_SAFE_INTEGER, Date.now()),
  };
}

export function sanitizeRule(value: unknown, childId: string): TimeRule {
  const raw = asRecord(value);
  return {
    childId,
    bedtimeEnabled: raw.bedtimeEnabled !== false,
    bedtime: cleanTime(raw.bedtime, "21:00"),
    weekendEnabled: raw.weekendEnabled === true,
    weekendLimit: clampMinutes(raw.weekendLimit, 180),
  };
}

/**
 * Turn whatever is in localStorage into a household the app can trust.
 * Anything unusable is dropped rather than allowed to break a page.
 */
export function sanitizeState(value: unknown): AppState {
  const raw = asRecord(value);

  const seen = new Set<string>();
  const children = (Array.isArray(raw.children) ? raw.children : [])
    .map((c, i) => sanitizeChild(c, i))
    .filter((c): c is Child => !!c)
    .filter((c) => {
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    });

  const childIds = new Set(children.map((c) => c.id));

  const tasks = (Array.isArray(raw.tasks) ? raw.tasks : [])
    .map((t, i) => sanitizeTask(t, i, childIds))
    .filter((t): t is Task => !!t);

  const rawRules = (Array.isArray(raw.rules) ? raw.rules : []).map(asRecord);
  const rules = children.map((child) => {
    const match = rawRules.find((r) => r.childId === child.id);
    return sanitizeRule(match, child.id);
  });

  const rawUsage = asRecord(raw.usage);
  const usage: Record<string, number> = {};
  for (const child of children) {
    usage[child.id] = clampNumber(rawUsage[child.id], 0, LIMITS.minutesMax * 2, 0);
  }

  const parentRaw = asRecord(raw.parent);
  return {
    parent: {
      name: cleanText(parentRaw.name, LIMITS.parentName) || "Priya Sharma",
      email: cleanText(parentRaw.email, LIMITS.email) || "priya@emberfamily.app",
    },
    children,
    tasks,
    rules,
    usage,
    lastSeen: clampNumber(raw.lastSeen, 0, Number.MAX_SAFE_INTEGER, Date.now()),
  };
}
