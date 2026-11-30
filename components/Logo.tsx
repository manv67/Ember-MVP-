/* ---------------------------------------------------------------
   Ember mark — a shield carrying a rising eagle
   --------------------------------------------------------------- */

export function EmberMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="ember-shield" x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0A2342" />
          <stop offset="1" stopColor="#16365C" />
        </linearGradient>
        <linearGradient id="ember-wing" x1="14" y1="18" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E7BE7C" />
          <stop offset="1" stopColor="#D4A056" />
        </linearGradient>
      </defs>

      {/* shield */}
      <path
        d="M24 2.5 43 8.6v13.9c0 11.2-7.7 19.5-19 23-11.3-3.5-19-11.8-19-23V8.6L24 2.5Z"
        fill="url(#ember-shield)"
      />
      <path
        d="M24 5.6 40 10.7v11.8c0 9.5-6.4 16.6-16 19.8-9.6-3.2-16-10.3-16-19.8V10.7L24 5.6Z"
        stroke="#D4A056"
        strokeOpacity="0.55"
        strokeWidth="1"
      />

      {/* eagle — wings lifted, head turned */}
      <path
        d="M24 15.6c1.5 0 2.7 1.1 2.7 2.6 0 .7-.2 1.3-.6 1.8 2.4-1.5 5.6-2.1 8.9-1.5-1.7 1.1-2.9 2.5-3.5 3.9 1.9-.4 3.7-.1 5.2.9-2.9.6-5 1.9-6.4 3.7-1.3 1.7-2.6 3.1-4 4.4-.7.7-1.4 1.1-2.3 1.1s-1.6-.4-2.3-1.1c-1.4-1.3-2.7-2.7-4-4.4-1.4-1.8-3.5-3.1-6.4-3.7 1.5-1 3.3-1.3 5.2-.9-.6-1.4-1.8-2.8-3.5-3.9 3.3-.6 6.5 0 8.9 1.5-.4-.5-.6-1.1-.6-1.8 0-1.5 1.2-2.6 2.7-2.6Z"
        fill="url(#ember-wing)"
      />
      <circle cx="24" cy="18.1" r="0.9" fill="#0A2342" />

      {/* ember at the base */}
      <path
        d="M24 37.4c1.9-1.1 3-2.6 3-4.4 0-1.5-.9-2.7-2-3.9-.6 1.2-1 2.4-1 3.6-1-.5-1.7-1.3-2-2.4-.7.9-1 1.9-1 2.9 0 1.8 1.1 3.2 3 4.2Z"
        fill="#D4A056"
        fillOpacity="0.9"
      />
    </svg>
  );
}

export function Logo({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <EmberMark size={compact ? 30 : 36} />
      <span className="flex flex-col leading-none">
        <span
          className="font-semibold tracking-[-0.02em] text-navy"
          style={{ fontSize: compact ? "1.05rem" : "1.2rem" }}
        >
          Ember
        </span>
        {!compact && (
          <span className="mt-1 text-[0.66rem] font-medium uppercase tracking-[0.16em] text-navy-muted">
            Safe, strong &amp; secure
          </span>
        )}
      </span>
    </span>
  );
}
