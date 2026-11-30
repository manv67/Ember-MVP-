"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle, Check, ChevronRight, X } from "lucide-react";
import { initialsOf, toneStyles } from "@/lib/format";
import type { Tone } from "@/lib/types";

/* ---------------------------------------------------------------
   Card
   --------------------------------------------------------------- */
export function Card({
  children,
  className = "",
  as: As = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
}) {
  return (
    <As
      className={`rounded-[1.4rem] border border-line bg-paper shadow-soft ${className}`}
    >
      {children}
    </As>
  );
}

/* ---------------------------------------------------------------
   Section header
   --------------------------------------------------------------- */
export function SectionTitle({
  children,
  action,
  className = "",
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-3 flex items-center justify-between gap-3 ${className}`}>
      <h2 className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-navy-muted">
        {children}
      </h2>
      {action}
    </div>
  );
}

/* ---------------------------------------------------------------
   Buttons
   --------------------------------------------------------------- */
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "gold" | "soft" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  full?: boolean;
  /** transient confirmation state, e.g. "✓ Saved" */
  done?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  full = false,
  done = false,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 select-none";
  const sizes = {
    sm: "h-9 px-4 text-[0.8rem]",
    md: "h-11 px-5 text-[0.875rem]",
    lg: "h-[3.25rem] px-7 text-[0.95rem]",
  };
  const variants = {
    primary:
      "bg-navy text-cream shadow-[0_10px_24px_-12px_rgba(10,35,66,0.6)] hover:bg-navy-soft",
    gold: "bg-gold text-navy shadow-gold hover:bg-gold-deep",
    soft: "bg-cream text-navy border border-line hover:border-line-strong hover:bg-cream-deep/60",
    ghost: "text-navy-muted hover:bg-navy/[0.05] hover:text-navy",
    outline: "border border-navy/15 text-navy hover:border-navy/30 hover:bg-navy/[0.03]",
    danger: "bg-navy text-cream hover:bg-navy-soft",
  };
  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}
      {...props}
    >
      {done ? (
        <span className="inline-flex items-center gap-2 text-gold">
          <Check size={16} strokeWidth={3} />
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  );
}

/* ---------------------------------------------------------------
   Icon tile — small rounded badge used next to titles
   --------------------------------------------------------------- */
export function IconTile({
  children,
  tone = "navy",
  size = "md",
}: {
  children: React.ReactNode;
  tone?: "navy" | "gold" | "sky";
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-9 w-9 rounded-xl",
    md: "h-11 w-11 rounded-[0.9rem]",
    lg: "h-14 w-14 rounded-2xl",
  };
  const tones = {
    navy: "bg-navy text-cream",
    gold: "bg-gold-soft text-gold-deep",
    sky: "bg-sky-soft text-sky",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${sizes[size]} ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------
   Avatar
   --------------------------------------------------------------- */
export function Avatar({
  name,
  tone = "sky",
  size = "md",
  className = "",
}: {
  name: string;
  tone?: Tone;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const t = toneStyles[tone] ?? toneStyles.sky;
  const sizes = {
    sm: "h-9 w-9 text-[0.72rem]",
    md: "h-12 w-12 text-sm",
    lg: "h-14 w-14 text-base",
    xl: "h-[4.5rem] w-[4.5rem] text-xl",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide ring-1 ${t.bg} ${t.fg} ${t.ring} ${sizes[size]} ${className}`}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}

/* ---------------------------------------------------------------
   Progress bar
   --------------------------------------------------------------- */
export function ProgressBar({
  value,
  max,
  tone = "navy",
  height = "h-2.5",
  label,
}: {
  value: number;
  max: number;
  tone?: "navy" | "gold" | "sky";
  height?: string;
  label?: string;
}) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  const tones = {
    navy: "bg-navy",
    gold: "bg-gold",
    sky: "bg-sky",
  };
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-cream-deep ${height}`}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-label={label ?? "Screen time used"}
    >
      <div
        className={`h-full rounded-full ${tones[tone]} transition-[width] duration-700 ease-out`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/* ---------------------------------------------------------------
   Sheet — modal on desktop, bottom sheet on mobile
   --------------------------------------------------------------- */
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  labelledBy?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // focus the first meaningful control
    const t = setTimeout(() => {
      const el = panelRef.current?.querySelector<HTMLElement>(
        "[data-autofocus], input, select, button"
      );
      el?.focus({ preventScroll: true });
    }, 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="animate-fade absolute inset-0 bg-navy/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy ?? titleId}
        className="animate-sheet-up relative flex max-h-[92dvh] w-full flex-col rounded-t-[1.75rem] bg-cream shadow-lift sm:max-w-lg sm:rounded-[1.75rem]"
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-navy/15 sm:hidden" />
        <div className="flex items-start justify-between gap-4 px-6 pb-1 pt-5">
          <div>
            <h2
              id={labelledBy ?? titleId}
              className="text-[1.25rem] font-semibold tracking-[-0.015em] text-navy"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-[0.85rem] leading-relaxed text-navy-muted">
                {description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="-mr-1.5 mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy-muted transition-colors hover:bg-navy/[0.06] hover:text-navy"
          >
            <X size={18} strokeWidth={2.2} />
          </button>
        </div>
        <div className="scroll-slim overflow-y-auto px-6 pb-6 pt-4">{children}</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   Confirm — the one dialog used for anything destructive
   --------------------------------------------------------------- */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // land on Cancel — the safe choice
    const t = setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("[data-cancel]")?.focus();
    }, 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-5">
      <div
        className="animate-fade absolute inset-0 bg-navy/40 backdrop-blur-[2px]"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="animate-pop relative w-full max-w-sm rounded-[1.4rem] border border-line bg-cream p-6 shadow-lift"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-gold-soft text-gold-deep">
          <AlertTriangle size={20} strokeWidth={2.2} />
        </div>
        <h2 className="text-[1.1rem] font-semibold leading-snug text-navy">{title}</h2>
        <p className="mt-1.5 text-[0.85rem] leading-relaxed text-ink/80">{body}</p>
        <div className="mt-6 flex gap-3">
          <Button
            type="button"
            variant="soft"
            full
            onClick={onCancel}
            data-cancel
            data-autofocus
          >
            {cancelLabel}
          </Button>
          <Button type="button" variant="danger" full onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   Pill
   --------------------------------------------------------------- */
export function Pill({
  children,
  tone = "muted",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "muted" | "gold" | "sky" | "navy";
  className?: string;
}) {
  const tones = {
    muted: "bg-navy/[0.055] text-navy-muted",
    gold: "bg-gold-soft text-gold-deep",
    sky: "bg-sky-soft text-sky",
    navy: "bg-navy text-cream",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.72rem] font-semibold leading-none ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------
   Empty state
   --------------------------------------------------------------- */
export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cream-deep text-navy/45">
        {icon}
      </div>
      <h3 className="text-[1.05rem] font-semibold text-navy">{title}</h3>
      <p className="mt-1.5 max-w-xs text-[0.875rem] leading-relaxed text-navy-muted">
        {body}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------
   Row — a tappable list row with chevron
   --------------------------------------------------------------- */
export function RowLink({
  onClick,
  children,
  className = "",
  ariaLabel,
}: {
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      className={`group flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-cream/70 ${className}`}
    >
      {children}
      <ChevronRight
        size={18}
        className="ml-auto shrink-0 text-navy/25 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-navy/45"
      />
    </button>
  );
}

/* ---------------------------------------------------------------
   Checkbox circle — used in forms
   --------------------------------------------------------------- */
export function CheckLine({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-[0.85rem] leading-relaxed text-navy-muted">
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-deep">
        <Check size={11} strokeWidth={3} />
      </span>
      {children}
    </li>
  );
}
