"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Moon, Plus, Sun, Timer } from "lucide-react";
import { useEmber, useToast } from "@/lib/store";
import { formatClock, formatMinutes } from "@/lib/format";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Pill,
  SectionTitle,
} from "@/components/ui";
import { MinuteSlider, Toggle, TimeSelect } from "@/components/forms";
import type { Tone } from "@/lib/types";

export default function TimeRulesPage() {
  const { children, rules, updateChild, updateRule } = useEmber();
  const { showToast } = useToast();
  const [activeId, setActiveId] = useState<string | null>(null);

  const active = children.find((c) => c.id === (activeId ?? children[0]?.id)) ?? null;
  const rule = active ? rules.find((r) => r.childId === active.id) : undefined;

  return (
    <div className="space-y-6">
      <header className="animate-rise">
        <Link
          href="/children"
          className="mb-3 inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-navy-muted transition-colors hover:text-navy"
        >
          <ArrowLeft size={14} />
          Children
        </Link>
        <h1 className="text-[1.7rem] font-semibold tracking-[-0.025em] text-navy">Time rules</h1>
        <p className="mt-1 text-[0.88rem] text-navy-muted">Clear boundaries, simply set.</p>
      </header>

      {children.length === 0 ? (
        <Card className="animate-rise">
          <EmptyState
            icon={<Timer size={26} strokeWidth={1.7} />}
            title="No children to set rules for"
            body="Add a child first, then choose their limits and bedtime."
            action={
              <Link href="/children">
                <Button variant="gold">
                  <Plus size={16} strokeWidth={2.4} />
                  Add a child
                </Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <>
          {children.length > 1 && (
            <div className="scroll-slim -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {children.map((c) => {
                const activeTab = c.id === active?.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setActiveId(c.id)}
                    aria-pressed={activeTab}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors ${
                      activeTab
                        ? "border-gold bg-gold text-navy"
                        : "border-line bg-paper text-navy-muted hover:border-line-strong hover:text-navy"
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          )}

          {active && rule && (
            <div key={active.id} className="space-y-6">
              <ChildRules
                childId={active.id}
                name={active.name}
                tone={brandTone(active.tone)}
                dailyLimit={active.dailyLimit}
                bedtimeEnabled={rule.bedtimeEnabled}
                bedtime={rule.bedtime}
                weekendEnabled={rule.weekendEnabled}
                weekendLimit={rule.weekendLimit}
                onSave={(patch) => {
                  updateChild(active.id, { dailyLimit: patch.dailyLimit });
                  updateRule(active.id, {
                    bedtimeEnabled: patch.bedtimeEnabled,
                    bedtime: patch.bedtime,
                    weekendEnabled: patch.weekendEnabled,
                    weekendLimit: patch.weekendLimit,
                  });
                  showToast("Rules updated");
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Avatars only ever use the three brand tints; the rest fold into them. */
function brandTone(tone: Tone): "sky" | "gold" | "lavender" {
  return tone === "gold" ? "gold" : tone === "lavender" ? "lavender" : "sky";
}

/* ---------------------------------------------------------------
   The rules editor for one child
   --------------------------------------------------------------- */
function ChildRules({
  childId,
  name,
  tone,
  dailyLimit,
  bedtimeEnabled,
  bedtime,
  weekendEnabled,
  weekendLimit,
  onSave,
}: {
  childId: string;
  name: string;
  tone: "sky" | "gold" | "lavender";
  dailyLimit: number;
  bedtimeEnabled: boolean;
  bedtime: string;
  weekendEnabled: boolean;
  weekendLimit: number;
  onSave: (patch: {
    dailyLimit: number;
    bedtimeEnabled: boolean;
    bedtime: string;
    weekendEnabled: boolean;
    weekendLimit: number;
  }) => void;
}) {
  const [limit, setLimit] = useState(dailyLimit);
  const [bedOn, setBedOn] = useState(bedtimeEnabled);
  const [bedTime, setBedTime] = useState(bedtime);
  const [weekOn, setWeekOn] = useState(weekendEnabled);
  const [weekend, setWeekend] = useState(weekendLimit);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setLimit(dailyLimit);
    setBedOn(bedtimeEnabled);
    setBedTime(bedtime);
    setWeekOn(weekendEnabled);
    setWeekend(weekendLimit);
  }, [childId, dailyLimit, bedtimeEnabled, bedtime, weekendEnabled, weekendLimit]);

  const dirty =
    limit !== dailyLimit ||
    bedOn !== bedtimeEnabled ||
    bedTime !== bedtime ||
    weekOn !== weekendEnabled ||
    weekend !== weekendLimit;

  return (
    <>
      <Card className="animate-rise overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line/70 px-5 py-4">
          <Avatar name={name} tone={tone} size="md" />
          <div>
            <p className="text-[0.95rem] font-semibold text-navy">{name}</p>
            <p className="text-[0.75rem] text-navy-muted">
              {formatMinutes(limit)} on weekdays
              {weekOn ? ` · ${formatMinutes(weekend)} at weekends` : ""}
            </p>
          </div>
        </div>

        {/* daily limit */}
        <div className="p-5">
          <div className="mb-1 flex items-center gap-2">
            <Clock size={15} className="text-sky" />
            <p className="text-[0.82rem] font-semibold text-navy">Daily screen-time limit</p>
          </div>
          <p className="mb-4 text-[0.76rem] leading-relaxed text-navy-muted">
            The most screen time {name} can use on a weekday.
          </p>
          <MinuteSlider value={limit} onChange={setLimit} label={`${name}'s daily limit`} />
        </div>

        {/* weekend */}
        <div className="border-t border-line/70 px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <Sun size={15} className="mt-0.5 text-gold-deep" />
              <div>
                <p className="text-[0.82rem] font-semibold text-navy">Weekend difference</p>
                <p className="mt-0.5 text-[0.76rem] leading-relaxed text-navy-muted">
                  A softer limit for Saturday and Sunday.
                </p>
              </div>
            </div>
            <Toggle
              checked={weekOn}
              onChange={setWeekOn}
              label={`Weekend limit for ${name}`}
            />
          </div>
          {weekOn && (
            <div className="animate-rise mt-4 rounded-xl bg-cream-deep/60 p-4">
              <MinuteSlider
                value={weekend}
                onChange={setWeekend}
                label={`${name}'s weekend limit`}
                min={30}
                max={480}
              />
              <p className="mt-2 text-[0.73rem] font-medium text-navy-muted">
                Weekends: {formatMinutes(weekend)} · Weekdays: {formatMinutes(limit)}
              </p>
            </div>
          )}
        </div>

        {/* bedtime */}
        <div className="border-t border-line/70 px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <Moon size={15} className="mt-0.5 text-navy" />
              <div>
                <p className="text-[0.82rem] font-semibold text-navy">Bedtime schedule</p>
                <p className="mt-0.5 text-[0.76rem] leading-relaxed text-navy-muted">
                  Screens switch off automatically each night.
                </p>
              </div>
            </div>
            <Toggle checked={bedOn} onChange={setBedOn} label={`Bedtime for ${name}`} />
          </div>

          {bedOn && (
            <div className="animate-rise mt-4 space-y-2.5">
              <p className="block text-[0.76rem] font-semibold text-navy">
                Screens off at <span className="text-gold-deep">{formatClock(bedTime)}</span>
              </p>
              <TimeSelect value={bedTime} onChange={setBedTime} label={`${name}'s bedtime`} />
              <div className="flex items-center gap-2 pt-0.5">
                <Pill tone="navy">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  Screens off at {formatClock(bedTime)}
                </Pill>
              </div>
            </div>
          )}
        </div>

        {/* save */}
        <div className="flex items-center gap-3 border-t border-line bg-cream-deep/35 p-4">
          <Button
            variant={dirty ? "primary" : "soft"}
            size="lg"
            full
            onClick={() => {
              onSave({
                dailyLimit: limit,
                bedtimeEnabled: bedOn,
                bedtime: bedTime,
                weekendEnabled: weekOn,
                weekendLimit: weekend,
              });
              setJustSaved(true);
              window.setTimeout(() => setJustSaved(false), 2200);
            }}
            className={dirty ? "" : "pointer-events-none opacity-60"}
            done={justSaved}
          >
            {justSaved ? "Saved" : dirty ? "Save rules" : "Save rules"}
          </Button>
        </div>
      </Card>
    </>
  );
}
