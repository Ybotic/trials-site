const PATHS = { pass: "M7 12.5l3.5 3.5L17 9", fail: "M8 8l8 8M16 8l-8 8", mixed: "M7 9.5h10M7 14.5h10M14.5 6.5l-5 11" };
const COLORS = { pass: "bg-approve text-card", fail: "bg-deny text-card", mixed: "bg-warm text-warm-ink" };

/** A tick, a cross, or a "not equal" sign. The shapes differ, so colour is never the only clue. */
export function Mark({ kind, className = "size-6" }: { kind: keyof typeof PATHS; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 rounded-full ${COLORS[kind]} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[kind]} />
    </svg>
  );
}
