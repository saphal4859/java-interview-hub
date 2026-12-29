import { CheckCircle2, MessageSquareText, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Question } from '../shared/types';
import { CodeBlock } from './CodeBlock';
import { MarkdownView } from './MarkdownView';

interface Props {
  question: Question;
  defaultOpenMental?: boolean;
  collapseSignal?: number;
  expandAllSignal?: number;
  onMcqAttempt?: (selected: string[], isCorrect: boolean) => void;
}

/**
 * Clean, flat editorial answer view (no nested accordions) used in Recall and Mock reveal panels.
 */
export function QuestionAccordion({ question, onMcqAttempt }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [checkedMcq, setCheckedMcq] = useState(false);

  useEffect(() => {
    setSelected([]);
    setCheckedMcq(false);
  }, [question.questionId]);

  const isMulti = question.questionType === 'MULTI_CHOICE';
  const hasMcq = question.options.length > 0;
  const correctSet = new Set(question.correctAnswers);
  const allCorrect =
    checkedMcq &&
    selected.length === correctSet.size &&
    selected.every((id) => correctSet.has(id));

  const checkMcq = () => {
    if (selected.length === 0) return;
    setCheckedMcq(true);
    const ok =
      selected.length === correctSet.size && selected.every((id) => correctSet.has(id));
    onMcqAttempt?.(selected, ok);
  };

  const hasContent =
    Boolean(question.mentalModel) ||
    Boolean(question.answerMarkdown) ||
    Boolean(question.codeSnippet) ||
    question.followUps.length > 0 ||
    hasMcq;

  if (!hasContent) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-4 text-xs text-[var(--muted)]">
        No answer content added yet for this question.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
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

      {question.answerMarkdown && <MarkdownView content={question.answerMarkdown} />}

      {question.codeSnippet && (
        <CodeBlock code={question.codeSnippet} lang={question.codeLang} />
      )}

      {question.followUps.length > 0 && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg)] p-3.5 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
            Likely Follow-Ups
          </div>
          {question.followUps.map((fu, idx) => (
            <div key={idx} className="space-y-0.5 text-xs leading-relaxed">
              <div className="font-semibold text-[var(--text)]">Q: {fu.q}</div>
              <div className="text-[var(--muted)]">
                <MarkdownView content={fu.a} />
              </div>
            </div>
          ))}
        </div>
      )}

      {hasMcq && (
        <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            {isMulti ? 'Quick Check (Select all that apply)' : 'Quick Check (MCQ)'}
          </div>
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
                    allCorrect ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                  }`}
                >
                  {allCorrect ? 'Spot on!' : `Answer: ${question.correctAnswers.join(', ')}`}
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
    </div>
  );
}
