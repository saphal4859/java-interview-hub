import { ChevronDown, CheckCircle2, XCircle, Lightbulb, Code2, AlertTriangle, BookOpen, ListChecks } from 'lucide-react';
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

export function QuestionAccordion({
  question,
  defaultOpenMental = true,
  collapseSignal = 0,
  expandAllSignal = 0,
  onMcqAttempt,
}: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>({
    mental: defaultOpenMental,
    answer: !defaultOpenMental,
    code: false,
    followups: false,
    mcq: question.options.length > 0,
  });
  const [openFollowUp, setOpenFollowUp] = useState<Record<number, boolean>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [checkedMcq, setCheckedMcq] = useState(false);

  useEffect(() => {
    setOpen({
      mental: defaultOpenMental,
      answer: !defaultOpenMental ? false : false,
      code: false,
      followups: false,
      mcq: question.options.length > 0,
    });
    setOpenFollowUp({});
    setSelected([]);
    setCheckedMcq(false);
  }, [question.questionId, defaultOpenMental, question.options.length]);

  useEffect(() => {
    if (collapseSignal > 0) {
      setOpen({ mental: false, answer: false, code: false, followups: false, mcq: false });
    }
  }, [collapseSignal]);

  useEffect(() => {
    if (expandAllSignal > 0) {
      setOpen({ mental: true, answer: true, code: true, followups: true, mcq: true });
    }
  }, [expandAllSignal]);

  const toggle = (key: string) => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));

  const isMulti = question.questionType === 'MULTI_CHOICE';
  const toggleOption = (id: string) => {
    if (checkedMcq) return;
    if (isMulti) {
      setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    } else {
      setSelected([id]);
    }
  };

  const checkMcq = () => {
    if (selected.length === 0) return;
    setCheckedMcq(true);
    const a = [...selected].sort().join(',');
    const b = [...question.correctAnswers].sort().join(',');
    onMcqAttempt?.(selected, a === b);
  };

  const correctSet = new Set(question.correctAnswers);
  const allCorrect =
    checkedMcq && [...selected].sort().join(',') === [...question.correctAnswers].sort().join(',');

  const layers = [
    question.mentalModel
      ? {
          key: 'mental',
          title: '1. Mental Model (30-sec hook)',
          icon: Lightbulb,
          accent: 'text-[var(--warning)]',
          body: <MarkdownView content={question.mentalModel} />,
        }
      : null,
    question.answerMarkdown
      ? {
          key: 'answer',
          title: '2. Structured Interview Answer',
          icon: BookOpen,
          accent: 'text-[var(--primary)]',
          body: <MarkdownView content={question.answerMarkdown} />,
        }
      : null,
    question.codeSnippet
      ? {
          key: 'code',
          title: '3. Code Example',
          icon: Code2,
          accent: 'text-[var(--success)]',
          body: <CodeBlock code={question.codeSnippet} lang={question.codeLang} />,
        }
      : null,
    question.followUps.length > 0
      ? {
          key: 'followups',
          title: `4. Follow-Up Traps (${question.followUps.length})`,
          icon: AlertTriangle,
          accent: 'text-[var(--accent)]',
          body: (
            <div className="space-y-2">
              {question.followUps.map((fu, idx) => {
                const isFuOpen = Boolean(openFollowUp[idx]);
                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFollowUp((p) => ({ ...p, [idx]: !p[idx] }))}
                      className="focus-ring w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-[var(--text)]"
                    >
                      <span>Q: {fu.q}</span>
                      <ChevronDown
                        size={14}
                        className={`shrink-0 text-[var(--muted)] transition-transform ${isFuOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isFuOpen && (
                      <div className="px-3 pb-2.5 pt-1 border-t border-[var(--border-subtle)] text-xs text-[var(--muted)] leading-relaxed">
                        <MarkdownView content={fu.a} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ),
        }
      : null,
    question.options.length > 0
      ? {
          key: 'mcq',
          title: isMulti ? 'Quick Check (Select all that apply)' : 'Quick Check (MCQ)',
          icon: ListChecks,
          accent: 'text-[var(--primary)]',
          body: (
            <div className="space-y-2.5">
              <div className="space-y-1.5">
                {question.options.map((opt) => {
                  const isPicked = selected.includes(opt.id);
                  const isRight = correctSet.has(opt.id);
                  let cls =
                    'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]';
                  if (checkedMcq && isRight) {
                    cls = 'border-[var(--success)] bg-[var(--success-soft)]';
                  } else if (checkedMcq && isPicked && !isRight) {
                    cls = 'border-[var(--danger)] bg-[var(--danger-soft)]';
                  } else if (isPicked) {
                    cls = 'border-[var(--primary)] bg-[var(--primary-soft)]';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleOption(opt.id)}
                      className={`focus-ring w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border text-left text-xs transition ${cls}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-md border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center font-mono font-semibold text-[11px] shrink-0">
                          {opt.id}
                        </span>
                        <span className="text-[var(--text)]">{opt.text}</span>
                      </span>
                      {checkedMcq && isRight && (
                        <CheckCircle2 size={15} className="text-[var(--success)] shrink-0" />
                      )}
                      {checkedMcq && isPicked && !isRight && (
                        <XCircle size={15} className="text-[var(--danger)] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!checkedMcq ? (
                  <button
                    type="button"
                    disabled={selected.length === 0}
                    onClick={checkMcq}
                    className="focus-ring px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary)] text-[var(--primary-fg)] disabled:opacity-40 transition"
                  >
                    Check Answer
                  </button>
                ) : (
                  <>
                    <span
                      className={`text-xs font-semibold ${allCorrect ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}
                    >
                      {allCorrect ? 'Spot on!' : `Correct answer: ${question.correctAnswers.join(', ')}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected([]);
                        setCheckedMcq(false);
                      }}
                      className="focus-ring px-2.5 py-1 rounded-lg text-xs border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      Try again
                    </button>
                  </>
                )}
              </div>
            </div>
          ),
        }
      : null,
  ].filter(Boolean) as Array<{
    key: string;
    title: string;
    icon: typeof Lightbulb;
    accent: string;
    body: React.ReactNode;
  }>;

  if (layers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-xs text-[var(--muted)]">
        No answer layers added yet for this question. Jot your own summary in Notes on the right!
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {layers.map(({ key, title, icon: Icon, accent, body }) => {
        const isOpen = Boolean(open[key]);
        return (
          <section
            key={key}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => toggle(key)}
              aria-expanded={isOpen}
              className="focus-ring w-full flex items-center justify-between gap-2 px-4 py-3 text-left hover:bg-[var(--surface-2)]/50 transition"
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                <Icon size={14} className={accent} />
                {title}
              </span>
              <ChevronDown
                size={15}
                className={`text-[var(--muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {isOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-[var(--border-subtle)]">{body}</div>
            )}
          </section>
        );
      })}
    </div>
  );
}
