"use client";

import { useId } from "react";

/* ---------------------------------------------------------------
   Shared form pieces
   --------------------------------------------------------------- */

export function Label({
  htmlFor,
  children,
  hint,
}: {
  htmlFor: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-baseline justify-between gap-3 text-[0.8rem] font-semibold text-navy"
    >
      <span>{children}</span>
      {hint && (
        <span className="text-[0.72rem] font-medium text-navy-muted">{hint}</span>
      )}
    </label>
  );
}

/* ---------------------------------------------------------------
   Text field
   --------------------------------------------------------------- */
export function TextInput({
  label,
  hint,
  error,
  id,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <div>
      <Label htmlFor={inputId} hint={hint}>
        {label}
      </Label>
      <input
        id={inputId}
        className={`field ${error ? "border-rose/50" : ""} ${className}`}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {error && <p className="mt-1.5 text-[0.75rem] font-medium text-rose">{error}</p>}
    </div>
  );
}

/* ---------------------------------------------------------------
   Segmented control
   --------------------------------------------------------------- */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex w-full rounded-full border border-line bg-cream-deep/70 p-1"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`flex-1 rounded-full font-semibold transition-all duration-200 ${
              size === "sm" ? "h-8 px-3 text-[0.75rem]" : "h-9 px-4 text-[0.8rem]"
            } ${
              selected
                ? "bg-paper text-navy shadow-[0_2px_8px_-2px_rgba(10,35,66,0.18)]"
                : "text-navy-muted hover:text-navy"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------
   Toggle
   --------------------------------------------------------------- */
export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[1.9rem] w-[3.35rem] shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-40 ${
        checked ? "bg-navy" : "bg-[#DCD4C6]"
      }`}
    >
      <span
        className={`absolute left-[3px] flex h-[1.45rem] w-[1.45rem] items-center justify-center rounded-full shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-[1.42rem] bg-gold" : "translate-x-0 bg-paper"
        }`}
      >
        {checked && <span className="h-1.5 w-1.5 rounded-full bg-white/85" />}
      </span>
    </button>
  );
}

/* ---------------------------------------------------------------
   Slider — minutes, 30m → 8h, 15-minute steps
   --------------------------------------------------------------- */
export function MinuteSlider({
  value,
  onChange,
  min = 30,
  max = 480,
  step = 15,
  label,
  format = (m) => {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    if (h === 0) return `${mm}m`;
    return mm === 0 ? `${h}h` : `${h}h ${mm}m`;
  },
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  format?: (minutes: number) => string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-3 flex items-end justify-between">
        <span className="text-[2rem] font-semibold leading-none tracking-[-0.02em] text-navy">
          {format(value)}
        </span>
        <span className="pb-1 text-[0.78rem] font-medium text-navy-muted">per day</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="ember-range w-full"
        style={{ ["--pct" as string]: `${pct}%` }}
      />
      <div className="mt-2 flex justify-between text-[0.68rem] font-medium uppercase tracking-[0.08em] text-navy-muted/80">
        <span>30m</span>
        <span>8h</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   Time picker — quiet native select, brand-styled
   --------------------------------------------------------------- */
export const TIME_OPTIONS: { value: string; label: string }[] = (() => {
  const out: { value: string; label: string }[] = [];
  for (let h = 17; h <= 23; h++) {
    for (const m of [0, 30]) {
      const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      const suffix = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 === 0 ? 12 : h % 12;
      out.push({
        value,
        label: `${h12}:${String(m).padStart(2, "0")} ${suffix}`,
      });
    }
  }
  return out;
})();

export function TimeSelect({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="field cursor-pointer appearance-none pr-10 font-medium"
      >
        {TIME_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}
