"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { useEmber, useToast } from "@/lib/store";
import {
  formatClock,
  formatMinutes,
  limitFor,
  toneOrder,
  toneStyles,
} from "@/lib/format";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  ProgressBar,
  Sheet,
} from "@/components/ui";
import { MinuteSlider, TextInput } from "@/components/forms";
import type { Child, Tone } from "@/lib/types";

export default function ChildrenPage() {
  const { children, tasks, rules, usage, addChild, updateChild, removeChild } = useEmber();
  const { showToast } = useToast();

  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<Child | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const child = selected ? children.find((c) => c.id === selected.id) ?? null : null;

  return (
    <div className="space-y-6">
      <header className="animate-rise flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.7rem] font-semibold tracking-[-0.025em] text-navy">Children</h1>
          <p className="mt-1 text-[0.88rem] text-navy-muted">
            Manage who's on your plan.
          </p>
        </div>
        <Button onClick={() => setAdding(true)} className="shrink-0">
          <Plus size={17} strokeWidth={2.4} />
          Add child
        </Button>
      </header>

      {children.length === 0 ? (
        <Card className="animate-rise overflow-hidden">
          <EmptyState
            icon={<Users size={26} strokeWidth={1.7} />}
            title="No children added yet"
            body="Tap + to get started. Add a name, an age and a daily limit — you can fine-tune everything later."
            action={
              <Button variant="gold" onClick={() => setAdding(true)}>
                <Plus size={16} strokeWidth={2.4} />
                Add your first child
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {children.map((c, i) => {
            const used = usage[c.id] ?? 0;
            const rule = rules.find((r) => r.childId === c.id);
            const limit = limitFor(c, rule);
            const pending = tasks.filter(
              (t) => t.childId === c.id && t.status === "pending"
            ).length;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setSelected(c);
                  setConfirmRemove(false);
                }}
                className="animate-rise group block w-full rounded-[1.4rem] border border-line/80 bg-paper p-4 text-left shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DCD3C4] hover:shadow-lift sm:p-5"
                style={{ animationDelay: `${i * 55}ms` }}
              >
                <div className="flex items-center gap-3.5">
                  <Avatar name={c.name} tone={c.tone} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[1.02rem] font-semibold text-navy">{c.name}</p>
                      <span className="shrink-0 rounded-full bg-cream-deep px-2 py-0.5 text-[0.68rem] font-semibold text-navy-muted">
                        {c.age} yrs
                      </span>
                    </div>
                    <p className="mt-0.5 text-[0.78rem] text-navy-muted">
                      {formatMinutes(used)} used of {formatMinutes(limit)}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-[0.95rem] font-semibold text-navy">{formatMinutes(limit)}</p>
                    <p className="text-[0.7rem] font-medium uppercase tracking-[0.08em] text-navy-muted/80">
                      daily limit
                    </p>
                  </div>
                  <ChevronLeft
                    size={18}
                    className="rotate-180 text-navy/25 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-navy/50"
                  />
                </div>

                <div className="mt-3.5 pl-[4.4rem]">
                  <ProgressBar
                    value={used}
                    max={limit}
                    tone={c.tone === "gold" ? "gold" : c.tone === "moss" ? "moss" : "sky"}
                    height="h-1.5"
                    label={`${c.name}'s screen time today`}
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[0.72rem] font-medium text-navy-muted">
                    <span>{formatMinutes(Math.max(0, limit - used))} left today</span>
                    {rule?.bedtimeEnabled && (
                      <span className="rounded-full bg-cream-deep/80 px-2 py-0.5">
                        bedtime {formatClock(rule.bedtime)}
                      </span>
                    )}
                    {pending > 0 && (
                      <span className="rounded-full bg-gold-soft px-2 py-0.5 font-semibold text-[#8A6121]">
                        {pending} to approve
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}

          <Link
            href="/time-rules"
            className="flex items-center justify-between rounded-[1.25rem] border border-dashed border-line bg-transparent px-4 py-3.5 text-[0.85rem] font-medium text-navy-muted transition-colors hover:border-[#D3C9B9] hover:text-navy"
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <ShieldCheck size={16} className="shrink-0 text-sky" />
              Bedtime &amp; weekend rules
            </span>
            <span className="shrink-0 whitespace-nowrap text-[0.75rem] font-semibold text-sky">
              Time rules →
            </span>
          </Link>
        </div>
      )}

      <AddChildSheet
        open={adding}
        children={children}
        onClose={() => setAdding(false)}
        onSave={(input) => {
          const created = addChild(input);
          setAdding(false);
          if (created) showToast(`${created.name} added`);
        }}
      />

      <Sheet
        open={!!child}
        onClose={() => {
          setSelected(null);
          setConfirmRemove(false);
        }}
        title={child ? child.name : "Child"}
        description={child ? `${child.age} years old` : undefined}
      >
        {child && (
          <EditChildForm
            key={child.id}
            child={child}
            onSave={(patch) => {
              updateChild(child.id, patch);
              setSelected(null);
              showToast("Child updated");
            }}
            onRemove={() => {
              if (!confirmRemove) {
                setConfirmRemove(true);
                return;
              }
              removeChild(child.id);
              setSelected(null);
              setConfirmRemove(false);
              showToast(`${child.name} removed`);
            }}
            confirmRemove={confirmRemove}
          />
        )}
      </Sheet>
    </div>
  );
}

/* ---------------------------------------------------------------
   Add child
   --------------------------------------------------------------- */
function AddChildSheet({
  open,
  children,
  onClose,
  onSave,
}: {
  open: boolean;
  children: Child[];
  onClose: () => void;
  onSave: (input: { name: string; age: number; dailyLimit: number }) => void;
}) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("10");
  const [limit, setLimit] = useState(120);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setName("");
    setAge("10");
    setLimit(120);
    setError(null);
  };

  return (
    <Sheet
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Add a child"
      description="A name, age and daily limit is all it takes."
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = name.trim();
          const ageNum = Number(age);
          if (trimmed.length < 2) {
            setError("Please enter a name with at least 2 letters.");
            return;
          }
          if (children.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
            setError("There's already a child with that name.");
            return;
          }
          if (!Number.isFinite(ageNum) || ageNum < 1 || ageNum > 18) {
            setError("Age should be between 1 and 18.");
            return;
          }
          setError(null);
          onSave({ name: trimmed, age: ageNum, dailyLimit: limit });
          reset();
        }}
      >
        <TextInput
          label="Name"
          placeholder="e.g. Maya"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          data-autofocus
          autoComplete="off"
          maxLength={40}
        />
        <TextInput
          label="Age"
          type="number"
          inputMode="numeric"
          min={1}
          max={18}
          value={age}
          onChange={(e) => setAge(e.target.value)}
        />

        <div className="rounded-[1.1rem] border border-line bg-paper p-4">
          <p className="mb-3 text-[0.8rem] font-semibold text-navy">Daily time limit</p>
          <MinuteSlider
            value={limit}
            onChange={setLimit}
            label="Daily time limit"
            min={30}
            max={480}
          />
        </div>

        {error && (
          <p role="alert" className="text-[0.78rem] font-medium text-rose">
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
          <Button type="submit" variant="primary" full>
            Save child
          </Button>
        </div>
      </form>
    </Sheet>
  );
}

/* ---------------------------------------------------------------
   Edit child
   --------------------------------------------------------------- */
function EditChildForm({
  child,
  onSave,
  onRemove,
  confirmRemove,
}: {
  child: Child;
  onSave: (patch: Partial<Omit<Child, "id">>) => void;
  onRemove: () => void;
  confirmRemove: boolean;
}) {
  const [name, setName] = useState(child.name);
  const [age, setAge] = useState(String(child.age));
  const [limit, setLimit] = useState(child.dailyLimit);
  const [tone, setTone] = useState<Tone>(child.tone);

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (trimmed.length < 2) return;
        const ageNum = Number(age);
        onSave({
          name: trimmed,
          age: Number.isFinite(ageNum) ? Math.min(18, Math.max(1, ageNum)) : child.age,
          dailyLimit: limit,
          tone,
        });
      }}
    >
      <div className="flex items-center gap-4 rounded-[1.1rem] border border-line bg-paper p-4">
        <Avatar name={name || child.name} tone={tone} size="xl" />
        <div className="min-w-0">
          <p className="text-[0.78rem] font-semibold text-navy">Avatar colour</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {toneOrder.map((t) => (
              <button
                key={t}
                type="button"
                aria-label={`Use ${t} avatar`}
                aria-pressed={tone === t}
                onClick={() => setTone(t)}
                className={`h-7 w-7 rounded-full ring-2 ring-offset-2 ring-offset-paper transition-transform ${toneStyles[t].dot} ${
                  tone === t ? "scale-110 ring-navy/70" : "ring-transparent hover:scale-105"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <TextInput
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={40}
        data-autofocus
      />
      <TextInput
        label="Age"
        type="number"
        inputMode="numeric"
        min={1}
        max={18}
        value={age}
        onChange={(e) => setAge(e.target.value)}
      />

      <div className="rounded-[1.1rem] border border-line bg-paper p-4">
        <p className="mb-3 text-[0.8rem] font-semibold text-navy">Daily time limit</p>
        <MinuteSlider value={limit} onChange={setLimit} label="Daily time limit" />
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row">
        <Button type="submit" variant="primary" full>
          Save changes
        </Button>
        <Button
          type="button"
          variant={confirmRemove ? "danger" : "soft"}
          onClick={onRemove}
          className="gap-2 sm:w-auto sm:shrink-0"
          aria-live="polite"
        >
          <Trash2 size={16} />
          {confirmRemove ? `Remove ${child.name}?` : "Remove"}
        </Button>
      </div>
      {confirmRemove && (
        <p className="text-[0.75rem] leading-relaxed text-navy-muted">
          This removes {child.name}, their tasks and their rules. Tap again to confirm.
        </p>
      )}
    </form>
  );
}
