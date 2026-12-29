import { previewIntervals } from '../shared/sm2';
import type { ProgressRow, Rating } from '../shared/types';

interface Props {
  progress?: ProgressRow;
  onRate: (rating: Rating) => void;
  showShortcuts?: boolean;
  compact?: boolean;
}

const RATINGS: Array<{ key: Rating; label: string; shortcut: string; border: string; text: string; bg: string }> = [
  {
    key: 'AGAIN',
    label: 'Again',
    shortcut: '1',
    border: 'border-[var(--danger)]/60 hover:border-[var(--danger)]',
    text: 'text-[var(--danger)]',
    bg: 'hover:bg-[var(--danger-soft)]',
  },
  {
    key: 'HARD',
    label: 'Hard',
    shortcut: '2',
    border: 'border-[var(--warning)]/60 hover:border-[var(--warning)]',
    text: 'text-[var(--warning)]',
    bg: 'hover:bg-[var(--warning-soft)]',
  },
  {
    key: 'GOOD',
    label: 'Good',
    shortcut: '3',
    border: 'border-[var(--success)]/60 hover:border-[var(--success)]',
    text: 'text-[var(--success)]',
    bg: 'hover:bg-[var(--success-soft)]',
  },
  {
    key: 'EASY',
    label: 'Easy',
    shortcut: '4',
    border: 'border-[var(--primary)]/60 hover:border-[var(--primary)]',
    text: 'text-[var(--primary)]',
    bg: 'hover:bg-[var(--primary-soft)]',
  },
];

export function Sm2RatingBar({ progress, onRate, showShortcuts = true, compact = false }: Props) {
  const intervals = previewIntervals(progress);

  return (
    <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
      {RATINGS.map((r) => (
        <button
          key={r.key}
          type="button"
          onClick={() => onRate(r.key)}
          className={`focus-ring rounded-xl border bg-[var(--bg)] px-2.5 ${compact ? 'py-2' : 'py-2.5'} text-center transition ${r.border} ${r.bg}`}
        >
          <div className={`text-xs font-semibold ${r.text} flex items-center justify-center gap-1.5`}>
            <span>{r.label}</span>
            {showShortcuts && (
              <kbd className="hidden sm:inline font-mono text-[10px] px-1 rounded bg-[var(--surface-2)] text-[var(--muted)] border border-[var(--border)]">
                {r.shortcut}
              </kbd>
            )}
          </div>
          <div className="text-xs font-mono tabular-nums text-[var(--muted)] mt-0.5">
            in {intervals[r.key]}
          </div>
        </button>
      ))}
    </div>
  );
}
