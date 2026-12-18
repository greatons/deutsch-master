export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-8 w-8" aria-hidden>
        <rect width="40" height="40" rx="11" fill="#039855" />
        <rect x="8" y="10" width="7" height="20" rx="3.5" fill="#93c5fd" />
        <rect x="16.5" y="14" width="7" height="16" rx="3.5" fill="#fca5a5" />
        <rect x="25" y="7" width="7" height="23" rx="3.5" fill="#bbf7d0" />
      </svg>
      {!compact && <span className="font-display text-[17px] font-extrabold tracking-tight">Deutsch<span className="text-brand-600 dark:text-brand-400">Master</span></span>}
      {compact && <span className="sr-only">Deutsch Master</span>}
    </span>
  );
}
