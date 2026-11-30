import type { AppState, Child, Task, TimeRule } from "./types";
import { dayKey } from "./format";
import { cleanText, cleanTime, clampMinutes, sanitizeState } from "./validate";

/* ---------------------------------------------------------------
   Seed — a calm, believable demo family
   --------------------------------------------------------------- */

const TODAY = () => dayKey(new Date());

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const STORAGE_KEY = "ember.household.v1";

/**
 * First visit — never a blank screen. One child, one sample task, and limits
 * that already look lived-in, so the app is demo-ready the moment it opens.
 */
export function createFirstVisitState(): AppState {
  const today = TODAY();
  const maya: Child = {
    id: "child-maya",
    name: "Maya",
    age: 11,
    dailyLimit: 180,
    tone: "sky",
  };

  const tasks: Task[] = [
    {
      id: "task-homework",
      childId: maya.id,
      title: "Finish homework",
      reward: 30,
      status: "todo",
      createdDay: today,
      completedDay: null,
      createdAt: Date.now() - 1000 * 60 * 25,
    },
  ];

  const rules: TimeRule[] = [
    {
      childId: maya.id,
      bedtimeEnabled: true,
      bedtime: "21:00",
      weekendEnabled: false,
      weekendLimit: 240,
    },
  ];

  return {
    parent: { name: "Priya Sharma", email: "priya@emberfamily.app" },
    children: [maya],
    tasks,
    rules,
    usage: { [maya.id]: 0 },
    lastSeen: Date.now(),
  };
}

/**
 * The fuller demo household behind "Reset the family". Same two children and
 * five tasks as before — resetting never loses the richer demo.
 */
export function createSeedState(): AppState {
  const today = TODAY();
  const maya: Child = {
    id: "child-maya",
    name: "Maya",
    age: 11,
    dailyLimit: 180,
    tone: "sky",
  };
  const leo: Child = {
    id: "child-leo",
    name: "Leo",
    age: 8,
    dailyLimit: 120,
    tone: "gold",
  };

  const tasks: Task[] = [
    {
      id: "task-homework",
      childId: maya.id,
      title: "Finish homework",
      reward: 30,
      status: "pending",
      createdDay: today,
      completedDay: null,
      createdAt: Date.now() - 1000 * 60 * 42,
    },
    {
      id: "task-piano",
      childId: maya.id,
      title: "Practice piano",
      reward: 30,
      status: "done",
      createdDay: today,
      completedDay: today,
      createdAt: Date.now() - 1000 * 60 * 60 * 3,
    },
    {
      id: "task-biscuit",
      childId: leo.id,
      title: "Feed Biscuit",
      reward: 15,
      status: "done",
      createdDay: today,
      completedDay: today,
      createdAt: Date.now() - 1000 * 60 * 60 * 2,
    },
    {
      id: "task-read",
      childId: maya.id,
      title: "Read for 20 minutes",
      reward: 10,
      status: "todo",
      createdDay: today,
      completedDay: null,
      createdAt: Date.now() - 1000 * 60 * 60,
    },
    {
      id: "task-bedroom",
      childId: leo.id,
      title: "Tidy bedroom",
      reward: 20,
      status: "todo",
      createdDay: today,
      completedDay: null,
      createdAt: Date.now() - 1000 * 60 * 45,
    },
  ];

  const rules: TimeRule[] = [
    {
      childId: maya.id,
      bedtimeEnabled: true,
      bedtime: "21:00",
      weekendEnabled: true,
      weekendLimit: 240,
    },
    {
      childId: leo.id,
      bedtimeEnabled: true,
      bedtime: "20:30",
      weekendEnabled: false,
      weekendLimit: 180,
    },
  ];

  return {
    parent: { name: "Priya Sharma", email: "priya@emberfamily.app" },
    children: [maya, leo],
    tasks,
    rules,
    usage: { [maya.id]: 105, [leo.id]: 40 },
    lastSeen: Date.now(),
  };
}

/* ---------------------------------------------------------------
   Create helpers — every input passes through the sanitisers
   --------------------------------------------------------------- */

export function makeChild(
  name: string,
  age: number,
  dailyLimit: number,
  tone: Child["tone"]
): Child {
  return {
    id: uid(),
    name: cleanText(name, 30),
    age,
    dailyLimit: clampMinutes(dailyLimit),
    tone,
  };
}

export function makeRule(childId: string, weekendLimit: number): TimeRule {
  return {
    childId,
    bedtimeEnabled: true,
    bedtime: "21:00",
    weekendEnabled: false,
    weekendLimit: clampMinutes(weekendLimit, 180),
  };
}

export function makeTask(childId: string, title: string, reward: number): Task {
  return {
    id: uid(),
    childId,
    title: cleanText(title, 80),
    reward,
    status: "todo",
    createdDay: TODAY(),
    completedDay: null,
    createdAt: Date.now(),
  };
}

export { uid, TODAY, cleanTime };

/* ---------------------------------------------------------------
   Persistence
   --------------------------------------------------------------- */

/** Read the household back, repaired field by field. */
export function loadState(): AppState {
  if (typeof window === "undefined") return createFirstVisitState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFirstVisitState();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return createFirstVisitState();
    const repaired = rollover(sanitizeState(parsed));
    // when the stored entry was partly unusable, rewrite it repaired so the
    // next load is already clean
    if (JSON.stringify(repaired) !== raw) saveState(repaired);
    return repaired;
  } catch {
    return createFirstVisitState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable — the app keeps working in memory */
  }
}

/** A new day starts with a clean usage counter and the same family setup. */
export function rollover(state: AppState): AppState {
  const last = dayKey(new Date(state.lastSeen || Date.now()));
  const today = TODAY();
  if (last === today) return { ...state, lastSeen: Date.now() };
  return {
    ...state,
    usage: Object.fromEntries(state.children.map((c) => [c.id, 0])),
    lastSeen: Date.now(),
  };
}
