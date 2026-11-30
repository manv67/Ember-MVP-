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
  createSeedState,
  loadState,
  makeChild,
  makeRule,
  makeTask,
  saveState,
  STORAGE_KEY,
} from "./seed";
import { dayKey, nextTone } from "./format";

/* ---------------------------------------------------------------
   Store — a single household, saved to this browser
   --------------------------------------------------------------- */

interface StoreValue {
  ready: boolean;
  parent: ParentProfile;
  children: Child[];
  tasks: Task[];
  rules: TimeRule[];
  usage: Record<string, number>;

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
  const [state, setState] = useState(() => createSeedState());
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  // hydrate from this browser after mount (keeps server/client markup identical)
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    const saved = loadState();
    setState({ ...saved, lastSeen: Date.now() });
    setReady(true);
  }, []);

  // persist
  useEffect(() => {
    if (!ready) return;
    saveState(state);
  }, [state, ready]);

  const updateParent = useCallback((patch: Partial<ParentProfile>) => {
    setState((s) => ({ ...s, parent: { ...s.parent, ...patch } }));
  }, []);

  const addChild = useCallback(
    (input: { name: string; age: number; dailyLimit: number }) => {
      const name = input.name.trim();
      if (!name) return null;
      const child = makeChild(
        name,
        Math.min(18, Math.max(1, Math.round(input.age))),
        Math.max(15, Math.round(input.dailyLimit)),
        "sky"
      );
      setState((s) => {
        const used = s.children.map((c) => c.tone);
        const withTone = { ...child, tone: nextTone(used) };
        return {
          ...s,
          children: [...s.children, withTone],
          rules: [...s.rules, makeRule(child.id, child.dailyLimit * 2)],
          usage: { ...s.usage, [child.id]: 0 },
          lastSeen: Date.now(),
        };
      });
      return child;
    },
    []
  );

  const updateChild = useCallback((id: string, patch: Partial<Omit<Child, "id">>) => {
    setState((s) => ({
      ...s,
      children: s.children.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const removeChild = useCallback((id: string) => {
    setState((s) => {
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
  }, []);

  const createTask = useCallback(
    (input: { childId: string; title: string; reward: number }) => {
      const title = input.title.trim();
      if (!title || !input.childId) return false;
      const task = makeTask(input.childId, title, Math.max(5, Math.round(input.reward)));
      setState((s) => ({ ...s, tasks: [task, ...s.tasks] }));
      return true;
    },
    []
  );

  const markDone = useCallback((taskId: string, childId: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === taskId && t.status === "todo" ? { ...t, status: "pending", childId } : t
      ),
    }));
  }, []);

  const approveTask = useCallback((taskId: string) => {
    const today = dayKey();
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === taskId ? { ...t, status: "done", completedDay: today } : t
      ),
    }));
  }, []);

  const denyTask = useCallback((taskId: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status: "denied" } : t)),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== taskId) }));
  }, []);

  const updateRule = useCallback(
    (childId: string, patch: Partial<Omit<TimeRule, "childId">>) => {
      setState((s) => ({
        ...s,
        rules: s.rules.map((r) => (r.childId === childId ? { ...r, ...patch } : r)),
      }));
    },
    []
  );

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setState(createSeedState());
  }, []);

  // hydrate the moment the tab becomes visible again, so "today" is right
  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      const saved = loadState();
      setState((s) => ({ ...s, ...saved, lastSeen: Date.now() }));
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
