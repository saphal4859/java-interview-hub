import {
  Bookmark,
  Check,
  CheckCircle2,
  Eye,
  Lightbulb,
  MessageSquareText,
  NotebookPen,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { previewIntervals } from '../shared/sm2';
import type { NoteRow, ProgressRow, Question, Rating } from '../shared/types';
import { CodeBlock } from './CodeBlock';
import { MarkdownView } from './MarkdownView';

interface Props {
  index: number;
  question: Question;
  selfTestMode: boolean;
  progress?: ProgressRow;
  note?: NoteRow;
  highlighted?: boolean;
  onRate: (rating: Rating) => void;
  onResetSchedule: () => void;
  onToggleBookmark: () => void;
  onSaveNote: (contentMarkdown: string, checklist?: number[]) => void;
  onMcqAttempt?: (selected: string[], isCorrect: boolean) => void;
}

const DIFF_CLS: Record<Question['difficulty'], string> = {
  EASY: 'bg-[var(--success-soft)] text-[var(--success)]',
  MEDIUM: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  HARD: 'bg-[var(--danger-soft)] text-[var(--danger)]',
};

const QUICK_RATINGS: Array<{ key: Rating; label: string; cls: string }> = [
  { key: 'AGAIN', label: 'Again', cls: 'hover:border-[var(--danger)] hover:text-[var(--danger)]' },
  { key: 'HARD', label: 'Hard', cls: 'hover:border-[var(--warning)] hover:text-[var(--warning)]' },
  { key: 'GOOD', label: 'Good', cls: 'hover:border-[var(--success)] hover:text-[var(--success)]' },
  { key: 'EASY', label: 'Easy', cls: 'hover:border-[var(--primary)] hover:text-[var(--primary)]' },
];

export function QuestionCard({
  index,
  question,
  selfTestMode,
  progress,
  note,
  highlighted = false,
  onRate,
  onResetSchedule,
  onToggleBookmark,
  onSaveNote,
  onMcqAttempt,
}: Props) {
  const [revealed, setRevealed] = useState(!selfTestMode);
  const [showHint, setShowHint] = useState(false);
  const [notesOpen, setNotesOpen] = useState(Boolean(note?.contentMarkdown));
  const [draftNote, setDraftNote] = useState(note?.contentMarkdown ?? '');
  const [selected, setSelected] = useState<string[]>([]);
  const [checkedMcq, setCheckedMcq] = useState(false);

  const focusedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setRevealed(!selfTestMode);
    if (selfTestMode) setShowHint(false);
  }, [selfTestMode, question.questionId]);

  useEffect(() => {
    if (!focusedRef.current) {
      setDraftNote(note?.contentMarkdown ?? '');
    }
  }, [note?.updatedAt, note?.contentMarkdown]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleNoteChange = (val: string) => {
    setDraftNote(val);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => onSaveNote(val), 350);
  };

  const toggleChecklist = (idx: number) => {
    const next = new Set(note?.checklist ?? []);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    onSaveNote(draftNote, Array.from(next).sort((a, b) => a - b));
  };

  const isMulti = question.questionType === 'MULTI_CHOICE';
  const hasMcq = question.options.length > 0;
  const correctSet = new Set(question.correctAnswers);
  const isMcqCorrect =
    checkedMcq &&
    selected.length === correctSet.size &&
    selected.every((id) => correctSet.has(id));

  const checkMcq = () => {
    if (selected.length === 0) return;
    setCheckedMcq(true);
    const ok =
      selected.length === correctSet.size && selected.every((id) => correctSet.has(id));
    onMcqAttempt?.(selected, ok);
    if (!revealed) setRevealed(true);
  };

  const intervals = previewIntervals(progress);
  const isScenario = question.tags.some((t) => t.toLowerCase() === 'scenario');
  const sm2Badge =
    progress?.status === 'MASTERED'
      ? { label: 'Mastered', cls: 'bg-[var(--success-soft)] text-[var(--success)]' }
      : progress?.status === 'REVIEW'
        ? { label: 'Review', cls: 'bg-[var(--warning-soft)] text-[var(--warning)]' }
        : null;

  return (
    <article
      id={`q-${question.questionId}`}
      className={`scroll-mt-24 rounded-2xl border bg-[var(--surface)] transition ${
        highlighted
          ? 'border-[var(--primary)] ring-2 ring-[var(--primary-soft)]'
          : 'border-[var(--border)]'
      }`}
    >
      {/* Question Header */}
      <div className="p-4 sm:p-6 pb-3.5 sm:pb-4 space-y-3">
        <div className="flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
            <span className="mt-0.5 w-7 h-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center font-mono text-xs font-semibold text-[var(--muted)] shrink-0">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className={`px-2 py-0.5 rounded-full font-semibold ${DIFF_CLS[question.difficulty]}`}>
                  {question.difficulty}
                </span>
                {isScenario && (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    Scenario
                  </span>
                )}
                {hasMcq && (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-medium">
                    MCQ
                  </span>
                )}
                {sm2Badge && (
                  <span className={`px-2 py-0.5 rounded-full font-medium ${sm2Badge.cls}`}>
                    {sm2Badge.label}
                  </span>
                )}
                <span className="font-mono text-[var(--placeholder)]">{question.questionId}</span>
              </div>
              <h2 className="text-[15px] sm:text-[17px] font-semibold leading-snug text-[var(--text)] break-words">
                {question.question}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={progress?.bookmarked ? 'Remove bookmark' : 'Bookmark question'}
            className="focus-ring p-1.5 rounded-lg border border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-2)] transition shrink-0"
          >
            <Bookmark
              size={15}
              className={
                progress?.bookmarked
                  ? 'fill-[var(--warning)] text-[var(--warning)]'
                  : 'text-[var(--muted)]'
              }
            />
          </button>
        </div>

        {/* Inline MCQ options always clickable right beneath prompt */}
        {hasMcq && (
          <div className="sm:pl-10 space-y-2 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {question.options.map((opt) => {
                const isPicked = selected.includes(opt.id);
                const isRight = correctSet.has(opt.id);
                let cls = 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]';
                if (checkedMcq && isRight) cls = 'border-[var(--success)] bg-[var(--success-soft)]';
                else if (checkedMcq && isPicked && !isRight)
                  cls = 'border-[var(--danger)] bg-[var(--danger-soft)]';
                else if (isPicked) cls = 'border-[var(--primary)] bg-[var(--primary-soft)]';

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (checkedMcq) return;
                      if (isMulti) {
                        setSelected((p) =>
                          p.includes(opt.id) ? p.filter((x) => x !== opt.id) : [...p, opt.id],
                        );
                      } else {
                        setSelected([opt.id]);
                      }
                    }}
                    className={`focus-ring flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-xs transition ${cls}`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-md border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center font-mono font-semibold text-[11px] shrink-0">
                        {opt.id}
                      </span>
                      <span className="text-[var(--text)] leading-snug">{opt.text}</span>
                    </span>
                    {checkedMcq && isRight && (
                      <CheckCircle2 size={14} className="text-[var(--success)] shrink-0" />
                    )}
                    {checkedMcq && isPicked && !isRight && (
                      <XCircle size={14} className="text-[var(--danger)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2.5">
              {!checkedMcq ? (
                <button
                  type="button"
                  disabled={selected.length === 0}
                  onClick={checkMcq}
                  className="focus-ring px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold disabled:opacity-40"
                >
                  Check Answer
                </button>
              ) : (
                <>
                  <span
                    className={`text-xs font-semibold ${
                      isMcqCorrect ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                    }`}
                  >
                    {isMcqCorrect
                      ? 'Correct!'
                      : `Answer: ${question.correctAnswers.join(', ')}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected([]);
                      setCheckedMcq(false);
                    }}
                    className="focus-ring text-xs text-[var(--muted)] hover:text-[var(--text)] underline"
                  >
                    Try again
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Self-Test Reveal Controls */}
        {!revealed && (
          <div className="sm:pl-10 space-y-2.5 pt-1">
            {showHint && question.hint && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--warning)]/40 bg-[var(--warning-soft)] px-3.5 py-2 text-xs text-[var(--text)]">
                <Lightbulb size={13} className="text-[var(--warning)] shrink-0 mt-0.5" />
                <span>{question.hint}</span>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold hover:opacity-90"
              >
                <Eye size={13} />
                Show Answer
              </button>
              {question.hint && (
                <button
                  type="button"
                  onClick={() => setShowHint((s) => !s)}
                  className="focus-ring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <Lightbulb size={13} />
                  {showHint ? 'Hide Hint' : 'Hint'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Editorial Open Answer Body */}
      {revealed && (
        <div className="px-4 sm:px-6 pb-4 sm:pb-5 sm:pl-16 space-y-4 min-w-0">
          {/* Spoken Interview Pitch */}
          {question.mentalModel && (
            <div className="rounded-xl border-l-4 border-[var(--primary)] bg-[var(--primary-soft)]/70 px-4 py-3 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
                <MessageSquareText size={12} />
                How to say it in an interview
              </div>
              <div className="text-sm leading-relaxed text-[var(--text)]">
                <MarkdownView content={question.mentalModel} />
              </div>
            </div>
          )}

          {/* Deep Teaching Breakdown */}
          {question.answerMarkdown && (
            <div className="space-y-1.5">
              <MarkdownView content={question.answerMarkdown} />
            </div>
          )}

          {/* Inline Code Example */}
          {question.codeSnippet && (
            <CodeBlock code={question.codeSnippet} lang={question.codeLang} />
          )}

          {/* Follow-Up Interview Questions */}
          {question.followUps.length > 0 && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] p-3.5 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                Likely Follow-Ups
              </div>
              <div className="space-y-2.5">
                {question.followUps.map((fu, idx) => (
                  <div key={idx} className="space-y-0.5 text-xs leading-relaxed">
                    <div className="font-semibold text-[var(--text)]">Q: {fu.q}</div>
                    <div className="text-[var(--muted)]">
                      <MarkdownView content={fu.a} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Self-Check Rubric Pills */}
          {question.rubric.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-medium text-[var(--muted)] mr-1">Key points:</span>
              {question.rubric.map((pt, idx) => {
                const checked = (note?.checklist ?? []).includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleChecklist(idx)}
                    className={`focus-ring inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] transition ${
                      checked
                        ? 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)] font-medium'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {checked && <Check size={11} strokeWidth={2.5} />}
                    <span>{pt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Inline Personal Note Drawer */}
          {notesOpen && (
            <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                My Own Notes
              </label>
              <textarea
                rows={3}
                value={draftNote}
                onChange={(e) => handleNoteChange(e.target.value)}
                onFocus={() => {
                  focusedRef.current = true;
                }}
                onBlur={() => {
                  focusedRef.current = false;
                  if (timerRef.current) {
                    window.clearTimeout(timerRef.current);
                    timerRef.current = null;
                    onSaveNote(draftNote);
                  }
                }}
                placeholder="Write your own shortcut, memory hook, or real project example…"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs text-[var(--text)] placeholder:text-[var(--placeholder)] focus-ring resize-y leading-relaxed"
              />
            </div>
          )}
        </div>
      )}

      {/* Footer Action Bar: Notes Toggle + Compact SM-2 Rating */}
      <div className="px-4 sm:px-6 sm:pl-16 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg)]/50 rounded-b-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center justify-between sm:justify-start gap-2">
          <button
            type="button"
            onClick={() => setNotesOpen((v) => !v)}
            className={`focus-ring inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-lg border text-xs transition ${
              notesOpen || note?.contentMarkdown
                ? 'border-[var(--primary)]/50 bg-[var(--primary-soft)] text-[var(--primary)] font-medium'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <NotebookPen size={12} />
            <span>{notesOpen ? 'Hide note' : note?.contentMarkdown ? 'Edit note' : 'Add note'}</span>
          </button>
          {selfTestMode && revealed && (
            <button
              type="button"
              onClick={() => setRevealed(false)}
              className="focus-ring text-xs text-[var(--muted)] hover:text-[var(--text)]"
            >
              Hide answer
            </button>
          )}
          {progress && progress.status !== 'NEW' && (
            <button
              type="button"
              onClick={onResetSchedule}
              aria-label="Reset SM-2 schedule"
              title="Reset schedule to New"
              className="focus-ring sm:hidden p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--danger)] transition"
            >
              <RotateCcw size={13} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1.5">
          {QUICK_RATINGS.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => onRate(r.key)}
              className={`focus-ring px-2 py-1.5 sm:py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[11px] font-medium text-[var(--muted)] transition text-center whitespace-nowrap ${r.cls}`}
              title={`Schedule next review in ${intervals[r.key]}`}
            >
              {r.label} <span className="font-mono opacity-70 hidden sm:inline">{intervals[r.key]}</span>
            </button>
          ))}
          {progress && progress.status !== 'NEW' && (
            <button
              type="button"
              onClick={onResetSchedule}
              aria-label="Reset SM-2 schedule"
              title="Reset schedule to New"
              className="focus-ring hidden sm:inline-flex p-1 rounded-lg text-[var(--muted)] hover:text-[var(--danger)] transition"
            >
              <RotateCcw size={12} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
