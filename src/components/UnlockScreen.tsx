import { Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useApp } from '../store/AppContext';

export function UnlockScreen() {
  const { unlock } = useApp();
  const [key, setKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await unlock(key.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid passphrase');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg)] text-[var(--text)]">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-5 shadow-lg"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
            <Lock size={18} />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight">Unlock Study Hub</h1>
            <p className="text-xs text-[var(--muted)]">Enter your personal access passphrase.</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="passphrase" className="text-xs font-medium text-[var(--muted)]">
            Passphrase
          </label>
          <input
            id="passphrase"
            type="password"
            autoFocus
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--placeholder)] focus-ring"
          />
          {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
        </div>

        <button
          type="submit"
          disabled={submitting || !key.trim()}
          className="w-full rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] hover:opacity-90 disabled:opacity-50 transition focus-ring"
        >
          {submitting ? 'Unlocking…' : 'Unlock'}
        </button>
      </form>
    </div>
  );
}
