import {
  AlertTriangle,
  CheckCircle2,
  FilePlus2,
  History,
  Pause,
  Play,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { QuestionAccordion } from '../components/QuestionAccordion';
import { Sm2RatingBar } from '../components/Sm2RatingBar';
import { getStagesForItem } from '../shared/designStages';
import type { Concept, Question, Rating } from '../shared/types';
import { useApp } from '../store/AppContext';

interface MockPrompt {
  id: string;
  label: string;
  trackId: string;
  groupName: string;
  kind: 'QUESTION' | 'CONCEPT';
  question?: Question;
  concept?: Concept;
}

const PRESETS = [
  { label: '5m', seconds: 300 },
  { label: '15m', seconds: 900 },
  { label: '30m', seconds: 1800 },
  { label: '45m', seconds: 2700 },
];

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MockPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    tracks,
    concepts,
    questions,
    progressMap,
    recentSessions,
    rateQuestion,
    logSession,
    appendToNote,
  } = useApp();

  const trackMap = useMemo(() => new Map(tracks.map((t) => [t.trackId, t])), [tracks]);

  const prompts = useMemo<MockPrompt[]>(() => {
    const out: MockPrompt[] = [];
    const conceptMap = new Map(concepts.map((c) => [c.conceptId, c]));

    for (const q of questions) {
      if (q.status !== 'ACTIVE') continue;
      if (q.questionType === 'SYSTEM_DESIGN' || q.questionType === 'DSA_PATTERN' || q.designStages.length > 0) {
        out.push({
          id: q.questionId,
          label: q.question,
          trackId: q.trackId,
          groupName: q.groupName,
          kind: 'QUESTION',
          question: q,
          concept: conceptMap.get(q.conceptId),
        });
      }
    }

    const coveredConcepts = new Set(out.map((o) => o.concept?.conceptId).filter(Boolean));
    for (const c of concepts) {
      if ((c.defaultMode === 'DESIGN' || c.defaultMode === 'DSA') && !coveredConcepts.has(c.conceptId)) {
        out.push({
          id: c.conceptId,
          label: c.title,
          trackId: c.trackId,
          groupName: c.groupName,
          kind: 'CONCEPT',
          concept: c,
        });
      }
    }

    return out;
  }, [concepts, questions]);

  const paramItem = searchParams.get('item');
  const activePrompt = useMemo<MockPrompt | undefined>(() => {
    if (paramItem) {
      const hit = prompts.find((p) => p.id === paramItem);
      if (hit) return hit;
      // Allow any arbitrary active question passed via ?item=
      const anyQ = questions.find((q) => q.questionId === paramItem);
      if (anyQ) {
        return {
          id: anyQ.questionId,
          label: anyQ.question,
          trackId: anyQ.trackId,
          groupName: anyQ.groupName,
          kind: 'QUESTION',
          question: anyQ,
          concept: concepts.find((c) => c.conceptId === anyQ.conceptId),
        };
      }
    }
    return prompts[0];
  }, [paramItem, prompts, questions, concepts]);

  const stages = useMemo(
    () => getStagesForItem(activePrompt?.question, activePrompt?.concept),
    [activePrompt],
  );

  const [presetSec, setPresetSec] = useState(900);
  const [remainingSec, setRemainingSec] = useState(900);
  const [running, setRunning] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const [scratchpad, setScratchpad] = useState('');
  const [showCurveball, setShowCurveball] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [roundSaved, setRoundSaved] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  // Reset round state only when switching prompt (not when changing timer preset)
  useEffect(() => {
    setRunning(false);
    setRemainingSec(presetSec);
    setStageIdx(0);
    setVisited(new Set([0]));
    setShowCurveball(false);
    setShowAnswer(false);
    setScratchpad('');
    setRoundSaved(false);
    setStatusMsg(null);
  }, [activePrompt?.id]);

  useEffect(() => {
    if (!running) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    timerRef.current = window.setInterval(() => {
      setRemainingSec((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [running]);

  const isLowTime = presetSec > 0 && remainingSec / presetSec < 0.2;
  const wordCount = scratchpad.trim() ? scratchpad.trim().split(/\s+/).length : 0;
  const activeStage = stages[Math.min(stageIdx, stages.length - 1)];

  const mockHistory = useMemo(
    () => recentSessions.filter((s) => s.mode === 'MOCK'),
    [recentSessions],
  );

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 2600);
  };

  const finishRound = () => {
    if (!activePrompt) return;
    setRunning(false);
    const elapsed = Math.max(0, presetSec - remainingSec);
    logSession({
      itemKey: activePrompt.id,
      mode: 'MOCK',
      rating: '',
      durationSec: elapsed,
      selectedAnswers: [],
      isCorrect: null,
      notesSnapshot: scratchpad.trim(),
    });
    setRoundSaved(true);
    flash(`Round saved to session history (${formatClock(elapsed)}).`);
  };

  const handleAppendToNotes = () => {
    if (!activePrompt || !scratchpad.trim()) return;
    appendToNote(
      activePrompt.id,
      activePrompt.kind,
      `Mock outline (${new Date().toLocaleDateString()}):\n${scratchpad.trim()}`,
    );
    flash('Appended whiteboard outline to My Notes.');
  };

  const handleRate = (rating: Rating) => {
    if (!activePrompt?.question) return;
    const elapsed = Math.max(0, presetSec - remainingSec);
    rateQuestion(
      activePrompt.question.questionId,
      rating,
      elapsed,
      roundSaved ? '' : scratchpad.trim(),
      'MOCK',
    );
    setRoundSaved(true);
    setRunning(false);
    flash(`Logged mock rating (${rating.toLowerCase()}) and updated SM-2 schedule.`);
  };

  return (
    <div className="space-y-4">
      {/* Top Bar: Prompt Picker + Timer */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Timer size={16} className="text-[var(--primary)] shrink-0" />
          <select
            aria-label="Select mock prompt"
            value={activePrompt?.id ?? ''}
            onChange={(e) => setSearchParams({ item: e.target.value })}
            className="flex-1 min-w-0 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs font-medium text-[var(--text)] focus-ring"
          >
            {prompts.map((p) => (
              <option key={p.id} value={p.id}>
                [{trackMap.get(p.trackId)?.shortName ?? p.trackId}] {p.label}
                {p.kind === 'QUESTION' ? ' ★' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs">
            {PRESETS.map((p) => (
              <button
                key={p.seconds}
                type="button"
                onClick={() => {
                  setRunning(false);
                  setPresetSec(p.seconds);
                  setRemainingSec(p.seconds);
                }}
                className={`focus-ring px-2 py-1 rounded-md font-mono transition ${
                  presetSec === p.seconds
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)] font-semibold'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <span
            className={`font-mono tabular-nums text-sm font-semibold px-3 py-1.5 rounded-lg border ${
              remainingSec === 0 || isLowTime
                ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)]'
            }`}
          >
            {formatClock(remainingSec)}
          </span>

          <button
            type="button"
            onClick={() => {
              if (remainingSec === 0) {
                setRemainingSec(presetSec);
                setRunning(true);
              } else {
                setRunning((r) => !r);
              }
            }}
            className="focus-ring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold hover:opacity-90"
          >
            {running ? <Pause size={13} /> : <Play size={13} />}
            {running ? 'Pause' : remainingSec === 0 ? 'Restart' : 'Start'}
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemainingSec(presetSec);
            }}
            aria-label="Reset timer"
            className="focus-ring p-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]"
          >
            <RotateCcw size={14} />
          </button>

          <button
            type="button"
            onClick={() => setShowHistory((h) => !h)}
            className="focus-ring inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)]"
          >
            <History size={13} />
            <span className="hidden sm:inline">History ({mockHistory.length})</span>
          </button>
        </div>
      </section>

      {activePrompt && (
        <>
          {/* Prompt Card */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
              <span className="uppercase tracking-wider font-semibold text-[var(--primary)]">
                {trackMap.get(activePrompt.trackId)?.title ?? activePrompt.trackId} · {activePrompt.groupName}
              </span>
              <span>
                Stages covered: <strong className="text-[var(--text)] font-mono">{visited.size}/{stages.length}</strong>
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-semibold text-[var(--text)] leading-snug">
              {activePrompt.label}
            </h1>
          </section>

          {/* Stage Stepper */}
          <section className={`grid gap-2 ${stages.length === 5 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
            {stages.map((st, idx) => {
              const active = idx === stageIdx;
              const done = visited.has(idx);
              return (
                <button
                  key={st.name}
                  type="button"
                  onClick={() => {
                    setStageIdx(idx);
                    setVisited((prev) => new Set(prev).add(idx));
                  }}
                  className={`focus-ring rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                      : done
                        ? 'border-[var(--success)]/60 bg-[var(--success-soft)] text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {st.name}
                </button>
              );
            })}
          </section>

          {/* Stage Guidance + Whiteboard Scratchpad */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                {activeStage.name}
              </div>
              <p className="text-xs text-[var(--text)] leading-relaxed">{activeStage.tip}</p>
              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
                <div className="text-xs font-medium text-[var(--muted)]">What interviewers listen for:</div>
                <ul className="space-y-1 text-xs text-[var(--text)] list-disc list-inside">
                  {activeStage.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Whiteboard Outline / Scratchpad
                </span>
                <span className="font-mono text-[var(--muted)]">
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
              </div>
              <textarea
                rows={8}
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                placeholder={'1. Clarify requirements & scale\n2. Components / API / DB schema\n3. Bottlenecks & failure modes\n4. Trade-offs vs alternatives'}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs font-mono text-[var(--text)] placeholder:text-[var(--placeholder)] leading-relaxed focus-ring resize-y"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={finishRound}
                  className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold hover:opacity-90"
                >
                  <CheckCircle2 size={14} />
                  Finish Round (Save to History)
                </button>
                <button
                  type="button"
                  disabled={!scratchpad.trim()}
                  onClick={handleAppendToNotes}
                  className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)] disabled:opacity-40 hover:border-[var(--primary)]"
                >
                  <FilePlus2 size={14} />
                  Append to My Notes
                </button>
              </div>
              {statusMsg && <div className="text-xs font-medium text-[var(--success)]">{statusMsg}</div>}
            </div>
          </section>

          {/* Optional Reveals & Post-Round Rating */}
          {activePrompt.question && (
            <section className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {activePrompt.question.followUps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCurveball((v) => !v)}
                    className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    <AlertTriangle size={14} className="text-[var(--accent)]" />
                    {showCurveball ? 'Hide Follow-up Curveball' : 'Reveal Follow-up Curveball'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAnswer((v) => !v)}
                  className="focus-ring px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--text)] hover:border-[var(--primary)]"
                >
                  {showAnswer ? 'Hide Reference Answer' : 'Reveal Reference Answer & Rubric'}
                </button>
              </div>

              {showCurveball && activePrompt.question.followUps.length > 0 && (
                <div className="rounded-2xl border border-[var(--accent)]/50 bg-[var(--accent-soft)] p-4 space-y-2 text-xs">
                  {activePrompt.question.followUps.map((fu, i) => (
                    <div key={i} className="space-y-1">
                      <div className="font-semibold text-[var(--text)]">Curveball: {fu.q}</div>
                      <div className="text-[var(--muted)]">{fu.a}</div>
                    </div>
                  ))}
                </div>
              )}

              {showAnswer && (
                <div className="space-y-3">
                  <QuestionAccordion question={activePrompt.question} defaultOpenMental />
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2.5">
                    <div className="text-xs font-medium text-[var(--muted)]">
                      Rate your mock performance (updates SM-2 schedule)
                    </div>
                    <Sm2RatingBar
                      progress={progressMap[activePrompt.question.questionId]}
                      onRate={handleRate}
                      showShortcuts={false}
                    />
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* Recent Mock History Drawer */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowHistory(false)} />
          <aside className="relative z-10 w-full max-w-md bg-[var(--surface)] border-l border-[var(--border)] p-5 h-full flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recent Mock History</h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto thin-scroll space-y-3">
              {mockHistory.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">
                  No completed mock rounds yet. Finish a round to save your outline here.
                </p>
              ) : (
                mockHistory.map((s) => (
                  <div
                    key={s.sessionId}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[var(--primary)] truncate">
                        {s.itemKey}
                      </span>
                      <span className="font-mono text-[var(--muted)] shrink-0">
                        {formatClock(s.durationSec)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                      <span>{new Date(s.createdAt).toLocaleString()}</span>
                      {s.rating && (
                        <span className="px-1.5 py-0.5 rounded bg-[var(--surface-2)] font-semibold">
                          {s.rating}
                        </span>
                      )}
                    </div>
                    {s.notesSnapshot && (
                      <pre className="whitespace-pre-wrap font-mono text-[11px] text-[var(--text)] bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg p-2 max-h-36 overflow-y-auto thin-scroll">
                        {s.notesSnapshot}
                      </pre>
                    )}
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
