"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Hourglass,
  ListChecks,
  Plus,
  Sparkles,
  Timer,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEmber, useToast } from "@/lib/store";
import {
  dayKey,
  earnedToday,
  earnedTodayAll,
  formatMinutes,
  limitFor,
  toneStyles,
} from "@/lib/format";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Pill,
  ProgressBar,
  SectionTitle,
  Sheet,
} from "@/components/ui";
import { TextInput } from "@/components/forms";
import { LIMITS, cleanText, validateTaskName } from "@/lib/validate";
import type { Child, Task } from "@/lib/types";

type View = "parent" | "child";

const REWARD_PRESETS = [15, 20, 30, 45, 60];

export default function TasksPage() {
  const {
    children,
    tasks,
    usage,
    rules,
    createTask,
    markDone,
    approveTask,
    denyTask,
    deleteTask,
  } = useEmber();
  const { showToast } = useToast();

  const [view, setView] = useState<View>("parent");
  const [childId, setChildId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  // the approval that just happened — its row stays visible a moment so the
  // confirmation lands where the tap happened, instead of vanishing silently
  const [justApproved, setJustApproved] = useState<Task | null>(null);
  // task ids marked done in this session, so each confirms itself in place
  const [sent, setSent] = useState<string[]>([]);

  const today = dayKey();
  const activeChild = children.find((c) => c.id === childId) ?? children[0] ?? null;

  const totals = useMemo(() => {
    const earned = earnedTodayAll(tasks, today);
    const pending = tasks.filter((t) => t.status === "pending");
    const doneToday = tasks.filter((t) => t.status === "done" && t.completedDay === today);
    return { earned, pending, doneToday };
  }, [tasks, today]);

  const childTasks = useMemo(() => {
    if (!activeChild) return { todo: [], pending: [], done: [] };
    const mine = tasks.filter((t) => t.childId === activeChild.id);
    return {
      todo: mine.filter((t) => t.status === "todo"),
      pending: mine.filter((t) => t.status === "pending" || t.status === "denied"),
      done: mine.filter((t) => t.status === "done" && t.completedDay === today),
    };
  }, [tasks, activeChild, today]);

  const childEarned = activeChild ? earnedToday(tasks, activeChild.id, today) : 0;

  return (
    <div className="space-y-6">
      <header className="animate-rise">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="whitespace-nowrap text-[1.7rem] font-semibold tracking-[-0.025em] text-navy">
              Tasks &amp; rewards
            </h1>
            <p className="mt-1 text-[0.88rem] text-navy-muted">Motivation, not restriction.</p>
          </div>
          {view === "parent" && (
            <Button onClick={() => setCreating(true)} className="shrink-0">
              <Plus size={17} strokeWidth={2.4} />
              New task
            </Button>
          )}
        </div>

        {/* Viewing as — two clear choices, the live one in gold */}
        <div className="mt-5">
          <div
            role="radiogroup"
            aria-label="Viewing as"
            className="inline-flex w-full max-w-md items-center gap-1.5 rounded-full border border-line bg-cream-deep/70 p-1.5"
          >
            <span className="hidden pl-3 pr-1 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-navy-muted sm:block">
              Viewing as
            </span>
            {(["parent", "child"] as View[]).map((option) => {
              const active = view === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setView(option)}
                  className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[0.82rem] font-semibold transition-all duration-200 ${
                    active
                      ? "bg-gold text-navy shadow-[0_2px_10px_-3px_rgba(212,160,86,0.9)]"
                      : "text-navy-muted hover:text-navy"
                  }`}
                >
                  {option === "parent" ? (
                    <UserRound size={14} strokeWidth={2.4} />
                  ) : (
                    <Sparkles size={14} strokeWidth={2.4} />
                  )}
                  {option === "parent" ? "Parent" : "Child"}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {view === "parent" ? (
        <ParentView
          children={children}
          tasks={tasks}
          today={today}
          earned={totals.earned}
          pending={totals.pending}
          doneToday={totals.doneToday}
          onApprove={(id, minutes) => {
            const task = tasks.find((t) => t.id === id) ?? null;
            approveTask(id);
            setJustApproved(task);
            window.setTimeout(() => setJustApproved(null), 2800);
            showToast(`Approved — +${formatMinutes(minutes)}`);
          }}
          onDeny={(id) => {
            denyTask(id);
            showToast("Sent back to to-do");
          }}
          onDelete={(id) => {
            if (confirmDelete !== id) {
              setConfirmDelete(id);
              return;
            }
            deleteTask(id);
            setConfirmDelete(null);
            showToast("Task removed");
          }}
          confirmDelete={confirmDelete}
          approvedNote={justApproved}
          onCreate={() => setCreating(true)}
        />
      ) : (
        <ChildView
          children={children}
          activeChild={activeChild}
          onSelect={setChildId}
          groups={childTasks}
          earned={childEarned}
          usage={activeChild ? usage[activeChild.id] ?? 0 : 0}
          rule={rules.find((r) => r.childId === activeChild?.id)}
          pendingCount={totals.pending.filter((t) => t.childId === activeChild?.id).length}
          sent={sent}
          onMarkDone={(task) => {
            markDone(task.id, task.childId);
            setSent((prev) => (prev.includes(task.id) ? prev : [...prev, task.id]));
            window.setTimeout(
              () => setSent((prev) => prev.filter((id) => id !== task.id)),
              3200
            );
            showToast("Sent to your parent ✓");
          }}
        />
      )}

      <CreateTaskSheet
        open={creating}
        children={children}
        defaultChildId={activeChild?.id ?? null}
        onClose={() => setCreating(false)}
        onSave={(input, childName) => {
          const ok = createTask(input);
          if (ok) {
            setCreating(false);
            showToast(`Task created for ${childName}`);
          }
        }}
      />
    </div>
  );
}

/* ===============================================================
   Parent view
   =============================================================== */
function ParentView({
  children,
  tasks,
  today,
  earned,
  pending,
  doneToday,
  onApprove,
  onDeny,
  onDelete,
  confirmDelete,
  approvedNote,
  onCreate,
}: {
  children: Child[];
  tasks: Task[];
  today: string;
  earned: number;
  pending: Task[];
  doneToday: Task[];
  onApprove: (id: string, minutes: number) => void;
  onDeny: (id: string) => void;
  onDelete: (id: string) => void;
  confirmDelete: string | null;
  /** the task approved a moment ago, held on screen with its confirmation */
  approvedNote: Task | null;
  onCreate: () => void;
}) {
  const byChild = (id: string) => children.find((c) => c.id === id);

  return (
    <div className="space-y-7">
      {/* approvals */}
      <section className="animate-rise">
        <SectionTitle
          action={pending.length > 0 ? <Pill tone="gold">{pending.length} waiting</Pill> : undefined}
        >
          Pending approvals
        </SectionTitle>

        {/* the just-approved task, held in place with its confirmation */}
        {approvedNote && (
          <Card className="mb-2.5 border-gold/40 bg-gold-soft/40 p-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={byChild(approvedNote.childId)?.name ?? "?"}
                tone={byChild(approvedNote.childId)?.tone ?? "sky"}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.92rem] font-semibold text-navy">
                  {approvedNote.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[0.78rem] font-semibold text-gold-deep">
                  <Check size={13} strokeWidth={3} />
                  +{formatMinutes(approvedNote.reward)} added to screen time
                </p>
              </div>
            </div>
          </Card>
        )}

        {pending.length === 0 ? (
          approvedNote ? null : (
          <Card className="px-5 py-8 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-sky-soft text-sky">
              <CheckCircle2 size={21} />
            </div>
            <p className="text-[0.9rem] font-semibold text-navy">
              All caught up — nothing waiting
            </p>
            <p className="mx-auto mt-1 max-w-[17rem] text-[0.8rem] leading-relaxed text-navy-muted">
              When a child marks a task done, it lands here for a one-tap approval.
            </p>
          </Card>
          )
        ) : (
          <div className="space-y-2.5">
            {pending.map((task, i) => {
              const child = byChild(task.childId);
              return (
                <Card
                  key={task.id}
                  className="animate-rise p-4"
                  // stagger each approval row in
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar name={child?.name ?? "?"} tone={child?.tone ?? "sky"} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-[0.92rem] font-semibold text-navy">{task.title}</p>
                        <p className="mt-0.5 truncate text-[0.76rem] text-navy-muted">
                          {child?.name ?? "Unknown"} · marked done{" "}
                          {new Date(task.createdAt).toLocaleTimeString("en-GB", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Pill tone="gold" className="mr-auto sm:mr-1">
                        <Timer size={12} />
                        +{formatMinutes(task.reward)}
                      </Pill>
                      <button
                        onClick={() => onDeny(task.id)}
                        aria-label={`Deny ${task.title}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper text-navy-muted transition-colors hover:border-line-strong hover:bg-cream-deep hover:text-navy"
                      >
                        <X size={16} strokeWidth={2.4} />
                      </button>
                      <button
                        onClick={() => onApprove(task.id, task.reward)}
                        aria-label={`Approve ${task.title}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-[0.8rem] font-semibold text-cream transition-colors hover:bg-navy-soft "
                      >
                        <Check size={15} strokeWidth={2.8} />
                        Approve
                      </button>
                    </div>
                  </div>

                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* today */}
      <section className="animate-rise">
        <SectionTitle>Today</SectionTitle>
        <Card className="overflow-hidden">
          <div className="grid grid-cols-2 divide-x divide-line/70">
            <div className="px-5 py-4">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-navy-muted">
                Completed
              </p>
              <p className="mt-1.5 text-[1.35rem] font-semibold leading-none text-navy">
                {doneToday.length}
                <span className="ml-1 text-[0.8rem] font-medium text-navy-muted">
                  {doneToday.length === 1 ? "task" : "tasks"}
                </span>
              </p>
            </div>
            <div className="bg-gold-soft/40 px-5 py-4">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-gold-deep">
                Time earned
              </p>
              <p className="mt-1.5 text-[1.35rem] font-semibold leading-none text-navy">
                +{formatMinutes(earned)}
              </p>
            </div>
          </div>

          <div className="border-t border-line/70">
            {children.length === 0 ? (
              <div className="px-5 py-4 text-[0.82rem] text-navy-muted">
                Add a child first, then create tasks for them.
              </div>
            ) : (
              children.map((child) => {
                const mine = tasks.filter(
                  (t) => t.childId === child.id && t.status === "done" && t.completedDay === today
                );
                const mineEarned = mine.reduce((s, t) => s + t.reward, 0);
                return (
                  <div
                    key={child.id}
                    className="flex items-center gap-3 border-b border-line/60 px-5 py-3 last:border-b-0"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${toneStyles[child.tone].dot}`} />
                    <span className="text-[0.85rem] font-medium text-navy">{child.name}</span>
                    <span className="ml-auto text-[0.78rem] font-medium text-navy-muted">
                      {mine.length} done ·{" "}
                      <span className="font-semibold text-navy">+{formatMinutes(mineEarned)}</span>
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </section>

      {/* all tasks */}
      <section className="animate-rise">
        <SectionTitle
          action={
            <button
              onClick={onCreate}
              className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-sky transition-colors hover:text-navy"
            >
              <Plus size={13} strokeWidth={2.6} />
              Create
            </button>
          }
        >
          All tasks
        </SectionTitle>

        {tasks.length === 0 ? (
          <Card>
            <EmptyState
              icon={<ListChecks size={26} strokeWidth={1.7} />}
              title="No tasks set. Create one below!"
              body="Set a reward in minutes and assign it to a child — it takes seconds."
              action={
                <Button variant="gold" onClick={onCreate}>
                  <Plus size={16} strokeWidth={2.4} />
                  Create the first task
                </Button>
              }
            />
          </Card>
        ) : (
          <Card className="overflow-hidden">
            {tasks.map((task) => {
              const child = byChild(task.childId);
              const meta =
                task.status === "done"
                  ? { label: "Approved", tone: "sky" as const, Icon: CheckCircle2 }
                  : task.status === "pending"
                  ? { label: "Waiting", tone: "gold" as const, Icon: Hourglass }
                  : { label: "To-do", tone: "muted" as const, Icon: Clock };
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-3 border-b border-line/60 px-4 py-3.5 last:border-b-0"
                >
                  <Avatar name={child?.name ?? "?"} tone={child?.tone ?? "sky"} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.88rem] font-medium text-navy">{task.title}</p>
                    <p className="mt-0.5 truncate text-[0.72rem] text-navy-muted">
                      {child?.name ?? "Unassigned"} · +{formatMinutes(task.reward)}
                    </p>
                  </div>
                  <Pill tone={meta.tone}>
                    <meta.Icon size={11} strokeWidth={2.6} />
                    {meta.label}
                  </Pill>
                  <button
                    onClick={() => onDelete(task.id)}
                    aria-label={
                      confirmDelete === task.id
                        ? `Confirm removing ${task.title}`
                        : `Remove ${task.title}`
                    }
                    className={`inline-flex h-8 items-center justify-center gap-1 rounded-full transition-all ${
                      confirmDelete === task.id
                        ? "bg-navy px-3 text-[0.72rem] font-semibold text-cream"
                        : "w-8 text-navy/25 hover:bg-cream-deep hover:text-navy"
                    }`}
                  >
                    {confirmDelete === task.id ? "Sure?" : <Trash2 size={15} />}
                  </button>
                </div>
              );
            })}
          </Card>
        )}
      </section>
    </div>
  );
}

/* ===============================================================
   Child view
   =============================================================== */
function ChildView({
  children,
  activeChild,
  onSelect,
  groups,
  earned,
  usage,
  rule,
  pendingCount,
  sent,
  onMarkDone,
}: {
  children: Child[];
  activeChild: Child | null;
  onSelect: (id: string) => void;
  groups: { todo: Task[]; pending: Task[]; done: Task[] };
  earned: number;
  usage: number;
  rule?: { weekendEnabled: boolean; weekendLimit: number };
  pendingCount: number;
  /** task ids just marked done in this session */
  sent: string[];
  onMarkDone: (task: Task) => void;
}) {
  if (!activeChild) {
    return (
      <Card className="animate-rise">
        <EmptyState
          icon={<ListChecks size={26} strokeWidth={1.7} />}
          title="No profiles added"
          body="Add a child on the Children page to see their tasks and earned time."
          action={
            <Link href="/children">
              <Button variant="primary">
                <Plus size={16} strokeWidth={2.4} />
                Add a child
              </Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const limit = limitFor(activeChild, rule);
  const left = Math.max(0, limit - usage);

  return (
    <div className="space-y-6">
      {/* child picker */}
      {children.length > 1 && (
        <div className="scroll-slim -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {children.map((c) => {
            const active = c.id === activeChild.id;
            return (
              <button
                key={c.id}
                onClick={() => onSelect(c.id)}
                aria-pressed={active}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors ${
                  active
                    ? "border-gold bg-gold text-navy"
                    : "border-line bg-paper text-navy-muted hover:border-line-strong hover:text-navy"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${active ? "bg-navy" : toneStyles[c.tone].dot}`}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      )}

      {/* earned hero */}
      <Card
        className="animate-rise relative overflow-hidden border-gold/40 bg-gradient-to-br from-gold-soft/55 via-gold-soft/70 to-gold-soft p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-gold/15 blur-2xl"
        />
        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-[1.15rem] font-bold leading-tight tracking-[-0.015em] text-navy">
              <UserRound size={18} strokeWidth={2.4} className="shrink-0 text-gold-deep" />
              <span className="truncate">{activeChild.name} — Tasks &amp; time</span>
            </h2>
            <p className="mt-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
              Time earned
            </p>
            <p className="mt-2 flex items-baseline gap-2">
              <Timer size={26} className="mb-1 text-gold-deep" strokeWidth={2} />
              <span className="text-[2.6rem] font-semibold leading-none tracking-[-0.03em] text-navy">
                {formatMinutes(earned)}
              </span>
            </p>
            <p className="mt-2 text-[0.82rem] font-medium text-gold-deep">
              {earned > 0
                ? `Nice work, ${activeChild.name} — watch it grow.`
                : `Complete a task to start earning, ${activeChild.name}.`}
            </p>
          </div>
          <Avatar name={activeChild.name} tone={activeChild.tone} size="lg" />
        </div>

        <div className="relative mt-5 rounded-xl bg-cream/70 p-3 backdrop-blur-sm">
          <div className="flex items-baseline justify-between text-[0.74rem] font-medium text-gold-deep">
            <span>{formatMinutes(usage)} used today</span>
            <span>{formatMinutes(left)} left</span>
          </div>
          <div className="mt-2">
            <ProgressBar
              value={usage}
              max={limit}
              tone="gold"
              height="h-2"
              label={`${activeChild.name}'s screen time today`}
            />
          </div>
        </div>
      </Card>

      {pendingCount > 0 && (
        <div className="animate-rise flex items-center gap-2.5 rounded-xl bg-gold-soft/70 px-4 py-3 text-[0.82rem] font-medium text-gold-deep">
          <Hourglass size={15} className="shrink-0" />
          {pendingCount} {pendingCount === 1 ? "task is" : "tasks are"} waiting for a parent.
        </div>
      )}

      <TaskGroup
        title="To do"
        tasks={groups.todo}
        child={activeChild}
        empty="Nothing to do right now — new tasks will appear here."
        sent={sent}
        onMarkDone={onMarkDone}
      />
      <TaskGroup
        title="Waiting for approval"
        tasks={groups.pending}
        child={activeChild}
        empty="Nothing waiting right now."
        pending
        sent={sent}
        onMarkDone={onMarkDone}
      />
      <TaskGroup
        title="Completed"
        tasks={groups.done}
        child={activeChild}
        empty="Tasks will show up here once a parent approves them."
        sent={sent}
        onMarkDone={onMarkDone}
      />
    </div>
  );
}

function TaskGroup({
  title,
  tasks,
  child,
  empty,
  pending = false,
  sent,
  onMarkDone,
}: {
  title: string;
  tasks: Task[];
  child: Child;
  empty: string;
  pending?: boolean;
  /** tasks that were just marked done — they confirm themselves in place */
  sent: string[];
  onMarkDone: (task: Task) => void;
}) {
  return (
    <section className="animate-rise">
      <SectionTitle
        action={
          tasks.length > 0 ? (
            <span className="text-[0.72rem] font-semibold text-navy-muted">{tasks.length}</span>
          ) : undefined
        }
      >
        {title}
      </SectionTitle>

      {tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-3 text-[0.8rem] text-navy-muted">
          {empty}
        </p>
      ) : (
        <div className="space-y-2.5">
          {tasks.map((task) =>
            pending ? (
              <div
                key={task.id}
                className={`flex items-center gap-3 rounded-[1.15rem] border p-3.5 ${
                  task.status === "denied"
                    ? "border-line-strong bg-cream-deep/70"
                    : "border-gold/35 bg-gold-soft/50"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    task.status === "denied" ? "bg-cream-deep text-navy" : "bg-gold-soft text-gold-deep"
                  }`}
                >
                  {task.status === "denied" ? (
                    <X size={16} strokeWidth={2.6} />
                  ) : (
                    <Hourglass size={16} strokeWidth={2.4} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.88rem] font-semibold text-navy">{task.title}</p>
                  <p
                    className={`mt-0.5 text-[0.74rem] font-medium ${
                      task.status === "denied" ? "text-navy" : "text-gold-deep"
                    }`}
                  >
                    {task.status === "denied"
                      ? "Not approved — ask your parent"
                      : "Waiting for parent approval"}
                  </p>
                </div>
                <Pill tone={task.status === "denied" ? "navy" : "gold"}>
                  <Timer size={11} />
                  +{formatMinutes(task.reward)}
                </Pill>
              </div>
            ) : (
              <button
                key={task.id}
                type="button"
                disabled={task.status !== "todo" || sent.includes(task.id)}
                onClick={() => onMarkDone(task)}
                className={`group flex w-full items-center gap-3 rounded-[1.15rem] border border-line bg-paper p-3.5 text-left shadow-soft transition-all duration-200 ${
                  task.status === "todo" && !sent.includes(task.id)
                    ? "hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-lift active:translate-y-0"
                    : "cursor-default"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                    task.status === "done"
                      ? "bg-sky-soft text-sky"
                      : sent.includes(task.id)
                      ? "bg-gold-soft text-gold-deep"
                      : "border border-dashed border-navy/20 text-navy/25 group-hover:border-gold/60 group-hover:text-gold-deep"
                  }`}
                >
                  {task.status === "done" ? (
                    <Check size={17} strokeWidth={3} />
                  ) : (
                    <Check size={16} strokeWidth={2.4} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-[0.9rem] font-semibold ${
                      task.status === "done" ? "text-navy/55 line-through" : "text-navy"
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="mt-0.5 text-[0.74rem] text-navy-muted">
                    {sent.includes(task.id) ? (
                      <span className="font-semibold text-gold-deep">
                        ✓ Sent for approval
                      </span>
                    ) : task.status === "done" ? (
                      "Approved by parent"
                    ) : (
                      `Tap when done · ${child.name}`
                    )}
                  </p>
                </div>
                <Pill tone={task.status === "done" ? "sky" : "gold"}>
                  <Timer size={11} />
                  +{formatMinutes(task.reward)}
                </Pill>
              </button>
            )
          )}
        </div>
      )}
    </section>
  );
}

/* ===============================================================
   Create task
   =============================================================== */
function CreateTaskSheet({
  open,
  children,
  defaultChildId,
  onClose,
  onSave,
}: {
  open: boolean;
  children: Child[];
  defaultChildId: string | null;
  onClose: () => void;
  onSave: (input: { childId: string; title: string; reward: number }, childName: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [reward, setReward] = useState(30);
  const [childId, setChildId] = useState<string | null>(defaultChildId);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setTitle("");
    setReward(30);
    setError(null);
  };

  const chooseChild = childId ?? children[0]?.id ?? null;

  return (
    <Sheet
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Create a task"
      description="Name it, set the reward, assign it — done."
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = cleanText(title, LIMITS.taskName);
          const titleError = validateTaskName(trimmed);
          if (titleError) {
            setError(titleError);
            return;
          }
          if (!chooseChild) {
            setError("Add a child before creating tasks.");
            return;
          }
          setError(null);
          const childName = children.find((c) => c.id === chooseChild)?.name ?? "your child";
          onSave({ childId: chooseChild, title: trimmed, reward }, childName);
          reset();
        }}
      >
        <TextInput
          label="Task name"
          placeholder="e.g. Finish homework"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
          maxLength={LIMITS.taskName}
          showCount
          autoComplete="off"
          data-autofocus
        />

        <div>
          <p className="mb-1.5 text-[0.8rem] font-semibold text-navy">Reward minutes</p>
          <div className="flex flex-wrap gap-2">
            {REWARD_PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setReward(m)}
                aria-pressed={reward === m}
                className={`h-9 rounded-full border px-3.5 text-[0.8rem] font-semibold transition-colors ${
                  reward === m
                    ? "border-navy bg-navy text-cream"
                    : "border-line bg-paper text-navy-muted hover:border-line-strong hover:text-navy"
                }`}
              >
                +{m}m
              </button>
            ))}
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[0.8rem] font-semibold text-navy-muted">
                +
              </span>
              <input
                type="number"
                min={5}
                max={240}
                step={5}
                value={reward}
                onChange={(e) => setReward(Number(e.target.value))}
                aria-label="Custom reward minutes"
                className="field h-9 w-[5.6rem] rounded-full pl-6 pr-3 text-[0.8rem] font-semibold"
              />
            </div>
          </div>
          {reward < 5 && (
            <p className="mt-1.5 text-[0.72rem] font-medium text-gold-deep">Minimum reward is 5 minutes.</p>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-[0.8rem] font-semibold text-navy">Assign to</p>
          {children.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-3 text-[0.8rem] text-navy-muted">
              No children yet — add one first.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {children.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChildId(c.id)}
                  aria-pressed={chooseChild === c.id}
                  className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                    chooseChild === c.id
                      ? "border-navy bg-paper shadow-[0_0_0_1px_rgba(10,35,66,1)]"
                      : "border-line bg-paper hover:border-line-strong"
                  }`}
                >
                  <Avatar name={c.name} tone={c.tone} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-[0.82rem] font-semibold text-navy">
                      {c.name}
                    </span>
                    <span className="block text-[0.68rem] text-navy-muted">{c.age} yrs</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-[0.78rem] font-medium text-gold-deep">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <Button
            type="button"
            variant="soft"
            full
            onClick={() => {
              reset();
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" full disabled={children.length === 0}>
            <Sparkles size={15} />
            Create
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
