"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Hourglass,
  ListChecks,
  Moon,
  Plus,
  Smartphone,
} from "lucide-react";
import { useEmber } from "@/lib/store";
import {
  dayKey,
  earnedTodayAll,
  formatClock,
  formatMinutes,
  limitFor,
  toneStyles,
} from "@/lib/format";
import {
  Avatar,
  Button,
  Card,
  IconTile,
  Pill,
  ProgressBar,
  SectionTitle,
} from "@/components/ui";

export default function DashboardPage() {
  const { ready, parent, children, tasks, rules, usage } = useEmber();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const today = dayKey();
  const earned = earnedTodayAll(tasks, today);
  const pending = tasks.filter((t) => t.status === "pending");
  const doneCount = tasks.filter((t) => t.status === "done" && t.completedDay === today).length;

  const totalUsed = children.reduce((sum, c) => sum + (usage[c.id] ?? 0), 0);
  const totalLimit = children.reduce(
    (sum, c) => sum + limitFor(c, rules.find((r) => r.childId === c.id)),
    0
  );

  const attention = pending.length > 0;
  const activeBedtimes = children
    .map((child) => {
      const rule = rules.find((r) => r.childId === child.id);
      return rule?.bedtimeEnabled ? { child, time: rule.bedtime } : null;
    })
    .filter(Boolean) as { child: (typeof children)[number]; time: string }[];

  const firstName = parent.name.split(" ")[0] || "there";
  const dateLabel = now
    ? now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
    : "Today";

  return (
    <div className="space-y-7">
      {/* greeting */}
      <section className="animate-rise">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[0.8rem] font-medium text-navy-muted">{dateLabel}</p>
          <Pill tone={attention ? "gold" : "sky"}>
            <span className={`h-1.5 w-1.5 rounded-full ${attention ? "bg-gold-deep" : "bg-sky"}`} />
            {!ready
              ? "Loading"
              : attention
              ? `${pending.length} to approve`
              : "Everything on track"}
          </Pill>
        </div>
        <h1 className="mt-1.5 text-[1.85rem] font-semibold leading-tight tracking-[-0.025em] text-navy sm:text-[2.1rem]">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 text-[0.82rem] font-medium text-navy-muted">
          Ember — safe, strong and secure.
        </p>
      </section>

      {/* the three cards */}
      <section className="grid gap-4 sm:grid-cols-2 md:gap-5" aria-label="Today at a glance">
        {/* screen time */}
        <Card className="animate-rise p-5 sm:col-span-2 sm:p-6" >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <IconTile tone="sky">
                <Smartphone size={20} strokeWidth={2} />
              </IconTile>
              <div>
                <h2 className="text-[0.95rem] font-semibold text-navy">Screen time today</h2>
                <p className="text-[0.78rem] text-navy-muted">
                  Across {children.length} {children.length === 1 ? "child" : "children"}
                </p>
              </div>
            </div>
            <span className="text-right">
              <span className="block text-[1.55rem] font-semibold leading-none tracking-[-0.02em] text-navy">
                {formatMinutes(totalUsed)}
              </span>
              <span className="mt-1 block text-[0.75rem] font-medium text-navy-muted">
                of {formatMinutes(totalLimit)} limit
              </span>
            </span>
          </div>

          <div className="mt-5">
            <ProgressBar value={totalUsed} max={Math.max(totalLimit, 1)} tone="navy" />
            <div className="mt-2.5 flex items-center justify-between text-[0.72rem] font-medium text-navy-muted">
              <span>{Math.round((totalUsed / Math.max(totalLimit, 1)) * 100)}% used</span>
              <span>{formatMinutes(Math.max(0, totalLimit - totalUsed))} left</span>
            </div>
          </div>

          {children.length > 0 && (
            <div className="mt-5 grid gap-x-5 gap-y-3 border-t border-line/70 pt-4 sm:grid-cols-2">
              {children.map((child) => {
                const used = usage[child.id] ?? 0;
                const limit = limitFor(child, rules.find((r) => r.childId === child.id));
                return (
                  <div key={child.id} className="flex items-center gap-3">
                    <Avatar name={child.name} tone={child.tone} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[0.82rem] font-semibold text-navy">
                          {child.name}
                        </span>
                        <span className="shrink-0 text-[0.72rem] font-medium text-navy-muted">
                          {formatMinutes(used)} / {formatMinutes(limit)}
                        </span>
                      </div>
                      <div className="mt-1.5">
                        <ProgressBar
                          value={used}
                          max={limit}
                          tone={child.tone === "gold" ? "gold" : "sky"}
                          height="h-1.5"
                          label={`${child.name}'s screen time`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* tasks & rewards */}
        <Card className="animate-rise p-5 sm:p-6" >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <IconTile tone="gold">
                <ListChecks size={20} strokeWidth={2} />
              </IconTile>
              <h2 className="text-[0.95rem] font-semibold text-navy">Tasks &amp; rewards</h2>
            </div>
            <Link
              href="/tasks"
              className="group inline-flex items-center gap-1 rounded-full text-[0.75rem] font-semibold text-sky transition-colors hover:text-navy"
            >
              Open
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-[2rem] font-semibold leading-none tracking-[-0.02em] text-navy">
                +{formatMinutes(earned)}
              </p>
              <p className="mt-1.5 text-[0.78rem] text-navy-muted">earned today</p>
            </div>
            <div className="text-right">
              <p className="text-[0.95rem] font-semibold text-navy">
                {doneCount} {doneCount === 1 ? "task" : "tasks"}
              </p>
              <p className="text-[0.78rem] text-navy-muted">completed</p>
            </div>
          </div>

          <div className="mt-5">
            {pending.length > 0 ? (
              <Link
                href="/tasks"
                className="flex items-center gap-2.5 rounded-xl bg-gold-soft/70 px-3 py-2.5 text-[0.8rem] font-medium text-gold-deep transition-colors hover:bg-gold-soft"
              >
                <Hourglass size={15} strokeWidth={2.2} className="shrink-0" />
                <span className="min-w-0 flex-1 truncate">
                  {pending.length} {pending.length === 1 ? "task" : "tasks"} waiting for approval
                </span>
                <ArrowRight size={14} className="shrink-0" />
              </Link>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl bg-sky-soft px-3 py-2.5 text-[0.8rem] font-medium text-sky">
                <CheckCircle2 size={15} strokeWidth={2.2} className="shrink-0" />
                All caught up — nothing to approve
              </div>
            )}
          </div>
        </Card>

        {/* bedtime */}
        <Card className="animate-rise p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <IconTile tone="navy">
                <Moon size={19} strokeWidth={2} />
              </IconTile>
              <h2 className="text-[0.95rem] font-semibold text-navy">Bedtime mode</h2>
            </div>
            <Link
              href="/children"
              className="group inline-flex items-center gap-1 rounded-full text-[0.75rem] font-semibold text-sky transition-colors hover:text-navy"
            >
              Edit
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-5">
            {activeBedtimes.length > 0 ? (
              <>
                <div className="flex items-baseline gap-2">
                  <p className="text-[2rem] font-semibold leading-none tracking-[-0.02em] text-navy">
                    {formatClock(activeBedtimes[0].time)}
                  </p>
                  <span className="text-[0.8rem] font-medium text-navy-muted">
                    {activeBedtimes.length === children.length
                      ? "screens off"
                      : `${activeBedtimes.length} of ${children.length}`}
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  {activeBedtimes.map(({ child, time }) => (
                    <div key={child.id} className="flex items-center gap-2 text-[0.8rem]">
                      <span className={`h-1.5 w-1.5 rounded-full ${toneStyles[child.tone].dot}`} />
                      <span className="font-medium text-navy">{child.name}</span>
                      <span className="text-navy-muted">— screens off at {formatClock(time)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-1 text-[0.72rem] font-semibold text-gold-deep">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  Active
                </div>
              </>
            ) : (
              <div className="py-2">
                <p className="text-[0.9rem] font-medium text-navy">Bedtime is off</p>
                <p className="mt-1 text-[0.8rem] text-navy-muted">
                  Turn it on to switch screens off automatically at night.
                </p>
              </div>
            )}
          </div>
        </Card>
      </section>

      {/* quick actions */}
      <section className="animate-rise">
        <SectionTitle>Quick actions</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link href="/time-rules" className="block">
            <Button variant="primary" size="lg" full className="justify-between px-6">
              <span className="inline-flex items-center gap-2.5">
                <Clock size={18} strokeWidth={2.2} />
                Manage limits
              </span>
              <ArrowRight size={18} />
            </Button>
          </Link>
          <Link href="/tasks" className="block">
            <Button variant="soft" size="lg" full className="px-6">
              <Plus size={17} />
              Create a task
            </Button>
          </Link>
        </div>
      </section>

      <footer className="pb-1 text-center text-[0.68rem] font-medium uppercase tracking-[0.16em] text-navy-muted/55">
        Ember · Safe, strong and secure
      </footer>
    </div>
  );
}
