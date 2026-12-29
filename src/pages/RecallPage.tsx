import {
  CheckCircle2,
  Database,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { QuestionAccordion } from '../components/QuestionAccordion';
import { Sm2RatingBar } from '../components/Sm2RatingBar';
import { useApp } from '../store/AppContext';
import { isQuestionDue } from '../shared/sm2';
import type { Difficulty, Question, Rating } from '../shared/types';

type Scope = 'due' | 'bookmarked' | 'all';

export function RecallPage() {
  const { tracks, questions, progressMap, notesMap, stats, rateQuestion, saveNote } = useApp();

  const [trackFilter, setTrackFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [scope, setScope] = useState<Scope>('due');

  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [weakIds, setWeakIds] = useState<string[]>([]);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [attemptText, setAttemptText] = useState('');
  const [cardStartedAt, setCardStartedAt] = useState<number>(Date.now());
  const [toast, setToast] = useState<string | null>(null);

  const trackMap = useMemo(() => new Map(tracks.map((t) => [t.trackId, t])), [tracks]);

  const activeQuestions = useMemo(
    () => questions.filter((q) => q.status === 'ACTIVE'),
    [questions],
  );

  const availableGroups = useMemo(() => {
    const groups = new Set<string>();
    for (const q of activeQuestions) {
      if (trackFilter === 'all' || q.trackId === trackFilter) {
        if (q.groupName) groups.add(q.groupName);
      }
    }
    return Array.from(groups).sort();
  }, [activeQuestions, trackFilter]);

  const buildQueue = useCallback(
    (source: Question[] = activeQuestions) => {
      const nowMs = Date.now();
      return source
        .filter((q) => trackFilter === 'all' || q.trackId === trackFilter)
        .filter((q) => groupFilter === 'all' || q.groupName === groupFilter)
        .filter((q) => diffFilter === 'all' || q.difficulty === diffFilter)
        .filter((q) => {
          if (scope === 'due') return isQuestionDue(progressMap[q.questionId], nowMs);
          if (scope === 'bookmarked') return Boolean(progressMap[q.questionId]?.bookmarked);
          return true;
        })
        .sort((a, b) => {
          const pa = trackMap.get(a.trackId)?.priority === 'HIGHEST' ? 0 : 1;
          const pb = trackMap.get(b.trackId)?.priority === 'HIGHEST' ? 0 : 1;
          if (pa !== pb) return pa - pb;
          return a.questionId.localeCompare(b.questionId);
        })
        .map((q) => q.questionId);
    },
    [activeQuestions, trackFilter, groupFilter, diffFilter, scope, progressMap, trackMap],
  );

  const questionIdFingerprint = useMemo(
    () =>
      activeQuestions
        .map((q) => q.questionId)
        .sort()
        .join('|'),
    [activeQuestions],
  );

  // Rebuild queue when filters or the actual set of question IDs change
  useEffect(() => {
    setQueueIds(buildQueue());
    setWeakIds([]);
    setReviewedCount(0);
    setRevealed(false);
    setShowHint(false);
    setAttemptText('');
    setCardStartedAt(Date.now());
  }, [trackFilter, groupFilter, diffFilter, scope, questionIdFingerprint]);

  const currentQuestion = useMemo(() => {
    const id = queueIds[0];
    if (!id) return undefined;
    return activeQuestions.find((q) => q.questionId === id);
  }, [queueIds, activeQuestions]);

  const handleRate = useCallback(
    (rating: Rating) => {
      if (!currentQuestion) return;
      const durationSec = Math.max(0, Math.round((Date.now() - cardStartedAt) / 1000));
      rateQuestion(currentQuestion.questionId, rating, durationSec);
      setReviewedCount((c) => c + 1);
      if (rating === 'AGAIN' || rating === 'HARD') {
        setWeakIds((prev) =>
          prev.includes(currentQuestion.questionId) ? prev : [...prev, currentQuestion.questionId],
        );
      }
      setQueueIds((prev) => prev.slice(1));
      setRevealed(false);
      setShowHint(false);
      setAttemptText('');
      setCardStartedAt(Date.now());
      setToast(`Rated ${rating.toLowerCase()} — scheduled next review.`);
      window.setTimeout(() => setToast(null), 2200);
    },
    [currentQuestion, cardStartedAt, rateQuestion],
  );

  // Keyboard shortcuts (ignored when inside inputs/textareas/selects)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (!currentQuestion) return;

      if (e.key.toLowerCase() === 'h' && currentQuestion.hint) {
        e.preventDefault();
        setShowHint((s) => !s);
      } else if (e.code === 'Space' && !revealed) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        if (e.key === '1') handleRate('AGAIN');
        else if (e.key === '2') handleRate('HARD');
        else if (e.key === '3') handleRate('GOOD');
        else if (e.key === '4') handleRate('EASY');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, revealed, handleRate]);

  const totalInSession = reviewedCount + queueIds.length;
  const pct = totalInSession > 0 ? Math.round((reviewedCount / totalInSession) * 100) : 0;

  const toggleRubricCheck = (idx: number) => {
    if (!currentQuestion) return;
    const existing = notesMap[currentQuestion.questionId];
    const nextSet = new Set(existing?.checklist ?? []);
    if (nextSet.has(idx)) nextSet.delete(idx);
    else nextSet.add(idx);
    saveNote(
      currentQuestion.questionId,
      'QUESTION',
      existing?.contentMarkdown ?? '',
      Array.from(nextSet).sort((a, b) => a - b),
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Compact filter bar */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 flex flex-wrap items-center gap-2">
        <select
          aria-label="Filter by track"
          value={trackFilter}
          onChange={(e) => {
            setTrackFilter(e.target.value);
            setGroupFilter('all');
          }}
          className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text)] focus-ring"
        >
          <option value="all">All tracks</option>
          {tracks.map((t) => (
            <option key={t.trackId} value={t.trackId}>
              {t.shortName}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by group"
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text)] focus-ring max-w-[180px]"
        >
          <option value="all">All groups</option>
          {availableGroups.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by difficulty"
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value as 'all' | Difficulty)}
          className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text)] focus-ring"
        >
          <option value="all">All difficulties</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>

        <div className="flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs ml-auto">
          {(
            [
              { id: 'due', label: 'Due' },
              { id: 'bookmarked', label: 'Saved' },
              { id: 'all', label: 'All' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScope(s.id)}
              className={`focus-ring px-2.5 py-1 rounded-md font-medium transition ${
                scope === s.id
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {/* Progress Strip */}
      {totalInSession > 0 && (
        <div className="space-y-1.5 px-1">
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span>
              Remaining: <strong className="text-[var(--text)] font-mono">{queueIds.length}</strong>
            </span>
            <span className="font-mono">
              Reviewed: <strong className="text-[var(--success)]">{reviewedCount}</strong> / {totalInSession}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
            <div
              className="h-full bg-[var(--primary)] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Recall Stage */}
      {activeQuestions.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto">
            <Database size={22} />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-[var(--text)]">No questions imported yet</h1>
            <p className="text-xs text-[var(--muted)] max-w-md mx-auto leading-relaxed">
              Your Google Sheet&apos;s Questions tab is empty. Add curated questions for any track
              from the Manage console, or browse concepts in Study Studio.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/manage"
              className="focus-ring px-4 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold"
            >
              Import Questions
            </Link>
            <Link
              to="/study"
              className="focus-ring px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)]"
            >
              Open Study Studio
            </Link>
          </div>
        </div>
      ) : !currentQuestion ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--success-soft)] text-[var(--success)] flex items-center justify-center mx-auto">
            {reviewedCount > 0 ? <CheckCircle2 size={24} /> : <Sparkles size={22} />}
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-[var(--text)]">
              {reviewedCount > 0 ? 'Queue complete!' : 'Nothing due right now'}
            </h1>
            <p className="text-xs text-[var(--muted)]">
              {reviewedCount > 0
                ? `You reviewed ${reviewedCount} question${reviewedCount === 1 ? '' : 's'} this session.`
                : 'Try switching to "All" or loosening a filter to practice ahead.'}
            </p>
          </div>
          {stats.streak > 0 && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--warning-soft)] text-[var(--warning)] text-xs font-semibold font-mono">
              <Flame size={13} />
              {stats.streak} day streak
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {weakIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQueueIds(weakIds);
                  setWeakIds([]);
                  setRevealed(false);
                }}
                className="focus-ring inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--warning)] text-[var(--primary-fg)] text-xs font-semibold"
              >
                <RotateCcw size={14} />
                Review {weakIds.length} weak card{weakIds.length === 1 ? '' : 's'} again
              </button>
            )}
            <button
              type="button"
              onClick={() => setScope('all')}
              className="focus-ring px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)]"
            >
              Practice All Questions
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Prompt Card */}
          <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-medium">
                  {trackMap.get(currentQuestion.trackId)?.shortName ?? currentQuestion.trackId}
                  {currentQuestion.groupName ? ` · ${currentQuestion.groupName}` : ''}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-medium ${
                    currentQuestion.difficulty === 'EASY'
                      ? 'bg-[var(--success-soft)] text-[var(--success)]'
                      : currentQuestion.difficulty === 'HARD'
                        ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                        : 'bg-[var(--warning-soft)] text-[var(--warning)]'
                  }`}
                >
                  {currentQuestion.difficulty}
                </span>
              </div>
              <span className="font-mono text-[var(--muted)]">{currentQuestion.questionId}</span>
            </div>

            <h1 className="text-lg sm:text-2xl font-semibold leading-snug text-[var(--text)]">
              {currentQuestion.question}
            </h1>

            {!revealed && (
              <div className="space-y-2">
                <label htmlFor="recall-attempt" className="block text-xs text-[var(--muted)]">
                  Explain aloud or jot key points first (forces active retrieval before reading)
                </label>
                <textarea
                  id="recall-attempt"
                  rows={3}
                  value={attemptText}
                  onChange={(e) => setAttemptText(e.target.value)}
                  placeholder="Key points you'd mention to an interviewer…"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--placeholder)] focus-ring resize-none"
                />
              </div>
            )}

            {showHint && currentQuestion.hint && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--warning)]/50 bg-[var(--warning-soft)] px-3.5 py-2.5 text-xs text-[var(--text)]">
                <Lightbulb size={14} className="text-[var(--warning)] shrink-0 mt-0.5" />
                <span>{currentQuestion.hint}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {currentQuestion.hint && (
                <button
                  type="button"
                  onClick={() => setShowHint((s) => !s)}
                  className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)] hover:border-[var(--warning)]"
                >
                  <Lightbulb size={13} />
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                  <kbd className="hidden sm:inline font-mono text-[10px] px-1 rounded bg-[var(--surface-2)] text-[var(--muted)] border border-[var(--border)]">
                    H
                  </kbd>
                </button>
              )}
              {!revealed && (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="focus-ring inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold hover:opacity-90 transition"
                >
                  Reveal Answer
                  <kbd className="hidden sm:inline font-mono text-[10px] px-1 rounded bg-black/20">
                    Space
                  </kbd>
                </button>
              )}
            </div>
          </article>

          {/* Revealed Answer + Rubric + SM-2 Rating */}
          {revealed && (
            <div className="space-y-4">
              <QuestionAccordion question={currentQuestion} defaultOpenMental />

              {currentQuestion.rubric.length > 0 && (
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Check what you recalled
                  </div>
                  <div className="space-y-1.5">
                    {currentQuestion.rubric.map((item, idx) => {
                      const checked = (notesMap[currentQuestion.questionId]?.checklist ?? []).includes(idx);
                      return (
                        <label
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRubricCheck(idx)}
                            className="mt-0.5 accent-[var(--primary)]"
                          />
                          <span className={checked ? 'line-through opacity-75' : ''}>{item}</span>
                        </label>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-3">
                <div className="text-xs font-medium text-[var(--muted)]">
                  How well did you recall this? (SM-2 schedules your next review)
                </div>
                <Sm2RatingBar
                  progress={progressMap[currentQuestion.questionId]}
                  onRate={handleRate}
                />
              </section>
            </div>
          )}

          {toast && (
            <div className="text-center text-xs font-medium text-[var(--success)]">{toast}</div>
          )}
        </div>
      )}
    </div>
  );
}
