"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Child, ParentProfile, Task, TimeRule } from "./types";
import {
  createFirstVisitState,
  createSeedState,
  loadState,
  makeChild,
  makeRule,
  makeTask,
  saveState,
  STORAGE_KEY,
} from "./seed";
import { dayKey, nextTone, toneOrder } from "./format";
import {
  cleanText,
  cleanTime,
  clampMinutes,
  clampNumber,
  cleanTone,
  LIMITS,
  validateChildName,
  validateParentName,
  validateTaskName,
} from "./validate";

/* ---------------------------------------------------------------
   Store — a single household, saved to this browser
   --------------------------------------------------------------- */

type SaveStatus = "idle" | "saved" | "error";

interface StoreValue {
  ready: boolean;
  parent: ParentProfile;
  children: Child[];
  tasks: Task[];
  rules: TimeRule[];
  usage: Record<string, number>;

  /** "saved" flashes for a moment after every successful write */
  saveStatus: SaveStatus;

  updateParent: (patch: Partial<ParentProfile>) => void;

  addChild: (input: { name: string; age: number; dailyLimit: number }) => Child | null;
  updateChild: (id: string, patch: Partial<Omit<Child, "id">>) => void;
  removeChild: (id: string) => void;

  createTask: (input: { childId: string; title: string; reward: number }) => boolean;
  markDone: (taskId: string, childId: string) => void;
  approveTask: (taskId: string) => void;
  denyTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;

  updateRule: (childId: string, patch: Partial<Omit<TimeRule, "childId">>) => void;

  /** resets the demo household back to its seeded state */
  resetDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function EmberProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(() => createFirstVisitState());
  const [ready, setReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const loaded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // the household as of the latest commit — lets callbacks read fresh state
  // without being re-created on every keystroke
  const latest = useRef<typeof state | null>(null);
  if (latest.current === null) latest.current = state;

  useEffect(() => {
    latest.current = state;
  }, [state]);

  // hydrate from this browser after mount (keeps server/client markup identical)
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    const saved = loadState();
    const hydrated = { ...saved, lastSeen: Date.now() };
    latest.current = hydrated;
    setState(hydrated);
    // a first visit seeds the demo household — write it straight away so the
    // family is stable from the very first page load
    saveState(hydrated);
    setReady(true);
  }, []);

  /** Write to localStorage and report whether it actually landed. */
  const persist = useCallback((next: typeof state) => {
    let ok = true;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      ok = false;
    }
    setSaveStatus(ok ? "saved" : "error");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaveStatus("idle"), ok ? 1600 : 3200);
    return ok;
  }, []);

  /** Every mutation goes through here, so every write is saved and confirmed. */
  const commit = useCallback(
    (update: (prev: typeof state) => typeof state) => {
      const prev = latest.current ?? state;
      const next = { ...update(prev), lastSeen: Date.now() };
      latest.current = next;
      setState(next);
      if (ready) persist(next);
    },
    [ready, persist]
  );

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const updateParent = useCallback(
    (patch: Partial<ParentProfile>) => {
      commit((s) => ({
        ...s,
        parent: {
          name:
            patch.name !== undefined
              ? cleanText(patch.name, LIMITS.parentName) || s.parent.name
              : s.parent.name,
          email:
            patch.email !== undefined
              ? cleanText(patch.email, LIMITS.email) || s.parent.email
              : s.parent.email,
        },
      }));
    },
    [commit]
  );

  const addChild = useCallback(
    (input: { name: string; age: number; dailyLimit: number }) => {
      const name = cleanText(input.name, LIMITS.childName);
      if (validateChildName(name)) return null;
      const child = makeChild(
        name,
        clampNumber(input.age, LIMITS.ageMin, LIMITS.ageMax, 10),
        clampMinutes(input.dailyLimit),
        "sky"
      );
      commit((s) => {
        const used = s.children.map((c) => c.tone);
        const withTone = { ...child, tone: nextTone(used) };
        return {
          ...s,
          children: [...s.children, withTone],
          rules: [...s.rules, makeRule(child.id, child.dailyLimit * 2)],
          usage: { ...s.usage, [child.id]: 0 },
        };
      });
      return child;
    },
    [commit]
  );

  const updateChild = useCallback(
    (id: string, patch: Partial<Omit<Child, "id">>) => {
      commit((s) => ({
        ...s,
        children: s.children.map((c) => {
          if (c.id !== id) return c;
          const next: Child = { ...c };
          if (patch.name !== undefined) {
            const name = cleanText(patch.name, LIMITS.childName);
            if (name) next.name = name;
          }
          if (patch.age !== undefined) {
            next.age = clampNumber(patch.age, LIMITS.ageMin, LIMITS.ageMax, c.age);
          }
          if (patch.dailyLimit !== undefined) {
            next.dailyLimit = clampMinutes(patch.dailyLimit, c.dailyLimit);
          }
          if (patch.tone !== undefined) {
            next.tone = toneOrder.includes(cleanTone(patch.tone)) ? cleanTone(patch.tone) : c.tone;
          }
          return next;
        }),
      }));
    },
    [commit]
  );

  const removeChild = useCallback(
    (id: string) => {
      commit((s) => {
        const usage = { ...s.usage };
        delete usage[id];
        return {
          ...s,
          children: s.children.filter((c) => c.id !== id),
          rules: s.rules.filter((r) => r.childId !== id),
          tasks: s.tasks.filter((t) => t.childId !== id),
          usage,
        };
      });
    },
    [commit]
  );

  const createTask = useCallback(
    (input: { childId: string; title: string; reward: number }) => {
      const title = cleanText(input.title, LIMITS.taskName);
      if (validateTaskName(title) || !input.childId) return false;
      const task = makeTask(
        input.childId,
        title,
        clampNumber(input.reward, LIMITS.rewardMin, LIMITS.rewardMax, 30)
      );
      commit((s) => ({ ...s, tasks: [task, ...s.tasks] }));
      return true;
    },
    [commit]
  );

  const markDone = useCallback(
    (taskId: string, childId: string) => {
      commit((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId && t.status === "todo" ? { ...t, status: "pending", childId } : t
        ),
      }));
    },
    [commit]
  );

  const approveTask = useCallback(
    (taskId: string) => {
      const today = dayKey();
      commit((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId ? { ...t, status: "done", completedDay: today } : t
        ),
      }));
    },
    [commit]
  );

  const denyTask = useCallback(
    (taskId: string) => {
      commit((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status: "denied" } : t)),
      }));
    },
    [commit]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      commit((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== taskId) }));
    },
    [commit]
  );

  const updateRule = useCallback(
    (childId: string, patch: Partial<Omit<TimeRule, "childId">>) => {
      commit((s) => ({
        ...s,
        rules: s.rules.map((r) => {
          if (r.childId !== childId) return r;
          return {
            ...r,
            bedtimeEnabled:
              patch.bedtimeEnabled !== undefined ? patch.bedtimeEnabled : r.bedtimeEnabled,
            bedtime: patch.bedtime !== undefined ? cleanTime(patch.bedtime, r.bedtime) : r.bedtime,
            weekendEnabled:
              patch.weekendEnabled !== undefined ? patch.weekendEnabled : r.weekendEnabled,
            weekendLimit:
              patch.weekendLimit !== undefined
                ? clampMinutes(patch.weekendLimit, r.weekendLimit)
                : r.weekendLimit,
          };
        }),
      }));
    },
    [commit]
  );

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    const fresh = createSeedState();
    setState(fresh);
    persist(fresh);
  }, [persist]);

  // hydrate the moment the tab becomes visible again, so "today" is right
  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      const saved = loadState();
      const hydrated = { ...saved, lastSeen: Date.now() };
      latest.current = hydrated;
      setState((s) => ({ ...s, ...hydrated }));
    };
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      parent: state.parent,
      children: state.children,
      tasks: state.tasks,
      rules: state.rules,
      usage: state.usage,
      saveStatus,
      updateParent,
      addChild,
      updateChild,
      removeChild,
      createTask,
      markDone,
      approveTask,
      denyTask,
      deleteTask,
      updateRule,
      resetDemo,
    }),
    [
      ready,
      state,
      saveStatus,
      updateParent,
      addChild,
      updateChild,
      removeChild,
      createTask,
      markDone,
      approveTask,
      denyTask,
      deleteTask,
      updateRule,
      resetDemo,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useEmber(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useEmber must be used inside <EmberProvider>");
  return ctx;
}

/* ---------------------------------------------------------------
   Toast — a single, quiet confirmation channel
   --------------------------------------------------------------- */

interface ToastValue {
  toast: string | null;
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastValue | null>(null);
let toastTimer: ReturnType<typeof setTimeout> | null = null;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      // let the exit transition play before we unmount
      setToast(null);
    }, 2400);
  }, []);

  const value = useMemo(() => ({ toast, showToast }), [toast, showToast]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast(): ToastValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
