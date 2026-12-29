import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Database,
  Eye,
  EyeOff,
  Layers,
  List,
  RotateCcw,
  Search,
  Timer,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QuestionAccordion } from '../components/QuestionAccordion';
import { Sm2RatingBar } from '../components/Sm2RatingBar';
import { useApp } from '../store/AppContext';
import type { Concept, ConceptStatus, Question, Rating } from '../shared/types';

interface NavEntry {
  id: string;
  kind: 'QUESTION' | 'CONCEPT';
  trackId: string;
  groupName: string;
  title: string;
  question?: Question;
  concept?: Concept;
}

function formatDue(dueAt: string): string {
  if (!dueAt) return 'Not scheduled yet';
  const diffMs = Date.parse(dueAt) - Date.now();
  if (Number.isNaN(diffMs)) return 'Due now';
  if (diffMs <= 0) return 'Due now';
  const mins = Math.round(diffMs / 60000);
  if (mins < 60) return `Due in ${mins}m`;
  const hrs = Math.round(mins / 60);
  if (hrs < 48) return `Due in ${hrs}h`;
  return `Due in ${Math.round(hrs / 24)}d`;
}

export function StudyPage() {
  const { trackId: paramTrackId, itemId: paramItemId } = useParams();
  const navigate = useNavigate();
  const {
    tracks,
    concepts,
    questions,
    progressMap,
    notesMap,
    setConceptStatus,
    rateQuestion,
    resetQuestionSchedule,
    toggleBookmark,
    saveNote,
    logSession,
  } = useApp();

  const [selectedTrackId, setSelectedTrackId] = useState<string>(paramTrackId ?? tracks[0]?.trackId ?? 'core-java');
  const [search, setSearch] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'content' | 'notes'>('content');
  const [collapseSignal, setCollapseSignal] = useState(0);
  const [expandAllSignal, setExpandAllSignal] = useState(0);
  const [quizCollapsed, setQuizCollapsed] = useState(false);

  useEffect(() => {
    if (paramTrackId && tracks.some((t) => t.trackId === paramTrackId)) {
      setSelectedTrackId(paramTrackId);
    }
  }, [paramTrackId, tracks]);

  const entries = useMemo<NavEntry[]>(() => {
    const activeQs = questions.filter((q) => q.status === 'ACTIVE' && q.trackId === selectedTrackId);
    const trackConcepts = concepts.filter((c) => c.trackId === selectedTrackId);
    const qsByConcept = new Map<string, Question[]>();
    const orphanQs: Question[] = [];

    for (const q of activeQs) {
      if (q.conceptId && trackConcepts.some((c) => c.conceptId === q.conceptId)) {
        const list = qsByConcept.get(q.conceptId) ?? [];
        list.push(q);
        qsByConcept.set(q.conceptId, list);
      } else {
        orphanQs.push(q);
      }
    }

    const out: NavEntry[] = [];
    for (const c of trackConcepts) {
      const linked = qsByConcept.get(c.conceptId) ?? [];
      if (linked.length > 0) {
        for (const q of linked) {
          out.push({
            id: q.questionId,
            kind: 'QUESTION',
            trackId: q.trackId,
            groupName: c.groupName,
            title: q.question,
            question: q,
            concept: c,
          });
        }
      } else {
        out.push({
          id: c.conceptId,
          kind: 'CONCEPT',
          trackId: c.trackId,
          groupName: c.groupName,
          title: c.title,
          concept: c,
        });
      }
    }
    for (const q of orphanQs) {
      out.push({
        id: q.questionId,
        kind: 'QUESTION',
        trackId: q.trackId,
        groupName: q.groupName || 'General',
        title: q.question,
        question: q,
      });
    }
    return out;
  }, [questions, concepts, selectedTrackId]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) => e.title.toLowerCase().includes(q) || e.groupName.toLowerCase().includes(q),
    );
  }, [entries, search]);

  const groupedEntries = useMemo(() => {
    const map = new Map<string, NavEntry[]>();
    for (const entry of filteredEntries) {
      const list = map.get(entry.groupName) ?? [];
      list.push(entry);
      map.set(entry.groupName, list);
    }
    return Array.from(map.entries());
  }, [filteredEntries]);

  const activeEntry = useMemo(() => {
    if (paramItemId) {
      const decoded = decodeURIComponent(paramItemId);
      const exact = entries.find((e) => e.id === decoded);
      if (exact) return exact;
      const byConcept = entries.find((e) => e.concept?.conceptId === decoded);
      if (byConcept) return byConcept;
    }
    // Prefer first entry with a real question when landing on a track
    return entries.find((e) => e.kind === 'QUESTION') ?? entries[0];
  }, [entries, paramItemId]);

  const activeIndex = activeEntry ? entries.findIndex((e) => e.id === activeEntry.id) : -1;
  const activeKey = activeEntry?.id ?? '';
  const activeType = activeEntry?.kind === 'QUESTION' ? 'QUESTION' : 'CONCEPT';
  const activeProgress = activeKey ? progressMap[activeKey] : undefined;
  const activeNote = activeKey ? notesMap[activeKey] : undefined;

  const [draftNote, setDraftNote] = useState(activeNote?.contentMarkdown ?? '');
  const noteFocusedRef = useRef(false);
  const noteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (noteTimerRef.current) {
      window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = null;
    }
    setDraftNote(activeNote?.contentMarkdown ?? '');
    setQuizCollapsed(false);
  }, [activeKey]);

  // Sync external updates (e.g., from remote sync or Mock Mode "Append to My Notes") when textarea isn't focused
  useEffect(() => {
    if (!noteFocusedRef.current && activeNote?.contentMarkdown !== undefined) {
      setDraftNote(activeNote.contentMarkdown);
    }
  }, [activeNote?.updatedAt]);

  useEffect(() => {
    return () => {
      if (noteTimerRef.current) window.clearTimeout(noteTimerRef.current);
    };
  }, []);

  const handleNoteChange = (val: string) => {
    setDraftNote(val);
    if (!activeKey) return;
    if (noteTimerRef.current) window.clearTimeout(noteTimerRef.current);
    const keySnapshot = activeKey;
    const typeSnapshot = activeType;
    noteTimerRef.current = window.setTimeout(() => {
      saveNote(keySnapshot, typeSnapshot, val);
    }, 350);
  };

  const toggleChecklist = (idx: number) => {
    if (!activeKey) return;
    const current = new Set(activeNote?.checklist ?? []);
    if (current.has(idx)) current.delete(idx);
    else current.add(idx);
    saveNote(activeKey, activeType, draftNote, Array.from(current).sort((a, b) => a - b));
  };

  const goToEntry = (entry: NavEntry) => {
    setMobileDrawerOpen(false);
    navigate(`/study/${entry.trackId}/${encodeURIComponent(entry.id)}`);
  };

  const handleTrackSwitch = (newTrackId: string) => {
    setSelectedTrackId(newTrackId);
    navigate(`/study/${newTrackId}`);
  };

  const toggleQuizMode = () => {
    if (quizCollapsed) {
      setExpandAllSignal((n) => n + 1);
      setQuizCollapsed(false);
    } else {
      setCollapseSignal((n) => n + 1);
      setQuizCollapsed(true);
    }
  };

  const linkedConcept = activeEntry?.concept;
  const conceptMastered =
    linkedConcept && progressMap[linkedConcept.conceptId]?.status === 'MASTERED';
  const linkedSiblingQs = useMemo(() => {
    if (!linkedConcept) return [];
    return questions.filter(
      (q) => q.status === 'ACTIVE' && q.conceptId === linkedConcept.conceptId,
    );
  }, [questions, linkedConcept]);
  const allLinkedMastered =
    linkedSiblingQs.length > 0 &&
    linkedSiblingQs.every((q) => progressMap[q.questionId]?.status === 'MASTERED');

  const dotColor = (entry: NavEntry) => {
    const s = progressMap[entry.id]?.status;
    if (s === 'MASTERED') return 'bg-[var(--success)]';
    if (s === 'REVIEW' || s === 'LEARNING') return 'bg-[var(--warning)]';
    return 'bg-[var(--border)]';
  };

  const sm2Status = activeProgress?.status === 'MASTERED'
    ? { label: 'Mastered', cls: 'bg-[var(--success-soft)] text-[var(--success)]' }
    : activeProgress?.status === 'REVIEW'
      ? { label: 'Review', cls: 'bg-[var(--warning-soft)] text-[var(--warning)]' }
      : { label: 'New', cls: 'bg-[var(--surface-2)] text-[var(--muted)]' };

  const sidebarContent = (
    <div className="flex flex-col h-full gap-3">
      <div className="space-y-2">
        <label className="sr-only" htmlFor="study-track-select">Select track</label>
        <select
          id="study-track-select"
          value={selectedTrackId}
          onChange={(e) => handleTrackSwitch(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs font-medium text-[var(--text)] focus-ring"
        >
          {tracks.map((t) => (
            <option key={t.trackId} value={t.trackId}>
              {t.sortOrder}. {t.title}
            </option>
          ))}
        </select>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics or questions…"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] pl-8 pr-2.5 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--placeholder)] focus-ring"
          />
        </div>
      </div>

      <div className="space-y-4 overflow-y-auto thin-scroll pr-1 max-h-[68vh]">
        {groupedEntries.map(([groupName, groupItems]) => (
          <div key={groupName} className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] px-1.5">
              {groupName}
            </div>
            {groupItems.map((entry) => {
              const isActive = entry.id === activeEntry?.id;
              const isBm = Boolean(progressMap[entry.id]?.bookmarked);
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => goToEntry(entry)}
                  className={`focus-ring w-full text-left flex items-start gap-2 px-2 py-2 rounded-lg border text-xs transition ${
                    isActive
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--text)] font-medium'
                      : 'border-transparent text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor(entry)}`} />
                  <span className="flex-1 min-w-0 leading-snug line-clamp-2">{entry.title}</span>
                  {entry.kind === 'QUESTION' && (
                    <span className="shrink-0 text-[10px] font-mono px-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--primary)]">
                      Q
                    </span>
                  )}
                  {isBm && (
                    <Bookmark size={11} className="shrink-0 mt-1 fill-[var(--warning)] text-[var(--warning)]" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Mobile controls bar */}
      <div className="lg:hidden flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="focus-ring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium"
        >
          <List size={14} />
          Topics
        </button>
        <div className="flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMobileTab('content')}
            className={`px-3 py-1 rounded-md font-medium ${
              mobileTab === 'content' ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'text-[var(--muted)]'
            }`}
          >
            Study
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('notes')}
            className={`px-3 py-1 rounded-md font-medium ${
              mobileTab === 'notes' ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'text-[var(--muted)]'
            }`}
          >
            Notes &amp; Rate
          </button>
        </div>
      </div>

      {/* Mobile topic drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileDrawerOpen(false)} />
          <div className="relative z-10 w-80 max-w-[88vw] bg-[var(--surface)] border-r border-[var(--border)] p-4 h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold">Topics &amp; Questions</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 min-h-0">{sidebarContent}</div>
          </div>
        </div>
      )}

      {/* 3-Pane Desktop Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left pane */}
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sticky top-20">
          {sidebarContent}
        </aside>

        {/* Center pane */}
        <section
          className={`lg:col-span-6 space-y-4 min-w-0 ${mobileTab === 'notes' ? 'hidden lg:block' : ''}`}
        >
          {!activeEntry ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
              Select a track or concept to begin studying.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-medium">
                      {activeEntry.groupName}
                    </span>
                    {activeEntry.question && (
                      <>
                        <span
                          className={`px-2 py-0.5 rounded-full font-medium ${
                            activeEntry.question.difficulty === 'EASY'
                              ? 'bg-[var(--success-soft)] text-[var(--success)]'
                              : activeEntry.question.difficulty === 'HARD'
                                ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                                : 'bg-[var(--warning-soft)] text-[var(--warning)]'
                          }`}
                        >
                          {activeEntry.question.difficulty}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--muted)] font-mono text-[11px]">
                          {activeEntry.question.questionType.replace('_', ' ')}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {activeEntry.question && (
                      <button
                        type="button"
                        onClick={toggleQuizMode}
                        className="focus-ring inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--muted)] hover:text-[var(--text)]"
                      >
                        {quizCollapsed ? <Eye size={13} /> : <EyeOff size={13} />}
                        <span>{quizCollapsed ? 'Expand all' : 'Quiz myself'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleBookmark(activeKey, activeType)}
                      aria-label="Toggle bookmark"
                      className="focus-ring p-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--warning)] transition"
                    >
                      <Bookmark
                        size={14}
                        className={
                          activeProgress?.bookmarked
                            ? 'fill-[var(--warning)] text-[var(--warning)]'
                            : 'text-[var(--muted)]'
                        }
                      />
                    </button>
                  </div>
                </div>

                <h1 className="text-lg sm:text-xl font-semibold leading-snug text-[var(--text)]">
                  {activeEntry.title}
                </h1>

                {activeEntry.question?.tags && activeEntry.question.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {activeEntry.question.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {activeEntry.question ? (
                <QuestionAccordion
                  question={activeEntry.question}
                  defaultOpenMental
                  collapseSignal={collapseSignal}
                  expandAllSignal={expandAllSignal}
                  onMcqAttempt={(selectedAnswers, isCorrect) =>
                    logSession({
                      itemKey: activeEntry.question!.questionId,
                      mode: 'QUIZ',
                      rating: isCorrect ? 'GOOD' : 'AGAIN',
                      durationSec: 0,
                      selectedAnswers,
                      isCorrect,
                      notesSnapshot: '',
                    })
                  }
                />
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-sm font-semibold text-[var(--text)]">
                      No curated questions linked yet
                    </div>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">
                      Use the notes panel to write your own explanation for this concept, or import a
                      curated question batch for this track whenever you&apos;re ready.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(activeEntry.concept?.defaultMode === 'DESIGN' ||
                      activeEntry.concept?.defaultMode === 'DSA') && (
                      <Link
                        to={`/mock?item=${encodeURIComponent(activeEntry.id)}`}
                        className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold"
                      >
                        <Timer size={14} />
                        Practice in Timed Mock
                      </Link>
                    )}
                    <Link
                      to="/manage"
                      className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)] hover:border-[var(--primary)]"
                    >
                      <Database size={14} />
                      Import Questions in Manage
                    </Link>
                  </div>
                </div>
              )}

              {/* Offer Mark Concept Mastered when all linked questions are mastered */}
              {activeEntry.kind === 'QUESTION' && linkedConcept && allLinkedMastered && !conceptMastered && (
                <div className="rounded-xl border border-[var(--success)]/40 bg-[var(--success-soft)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text)]">
                    All {linkedSiblingQs.length} linked question(s) for{' '}
                    <strong>{linkedConcept.title}</strong> are mastered!
                  </span>
                  <button
                    type="button"
                    onClick={() => setConceptStatus(linkedConcept.conceptId, 'MASTERED')}
                    className="focus-ring inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[var(--success)] text-[var(--primary-fg)] font-semibold"
                  >
                    <Check size={13} />
                    Mark concept mastered
                  </button>
                </div>
              )}

              {/* Prev / Next footer */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => activeIndex > 0 && goToEntry(entries[activeIndex - 1])}
                  className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium disabled:opacity-40 hover:border-[var(--primary)] transition"
                >
                  <ArrowLeft size={14} />
                  Previous
                </button>
                <span className="text-xs font-mono text-[var(--muted)]">
                  {activeIndex >= 0 ? `${activeIndex + 1} / ${entries.length}` : ''}
                </span>
                <button
                  type="button"
                  disabled={activeIndex < 0 || activeIndex >= entries.length - 1}
                  onClick={() =>
                    activeIndex >= 0 && activeIndex < entries.length - 1 && goToEntry(entries[activeIndex + 1])
                  }
                  className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium disabled:opacity-40 hover:border-[var(--primary)] transition"
                >
                  Next
                  <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}
        </section>

        {/* Right pane: Status + SM-2 / Concept Toggle + Notes + Rubric */}
        <aside
          className={`lg:col-span-3 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 lg:sticky lg:top-20 ${
            mobileTab === 'content' ? 'hidden lg:block' : ''
          }`}
        >
          {activeEntry?.kind === 'QUESTION' && activeEntry.question ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  SM-2 Status
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${sm2Status.cls}`}>
                  {sm2Status.label}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>{formatDue(activeProgress?.dueAt ?? '')}</span>
                {activeProgress && activeProgress.status !== 'NEW' && (
                  <button
                    type="button"
                    onClick={() => resetQuestionSchedule(activeEntry.question!.questionId)}
                    className="focus-ring inline-flex items-center gap-1 text-[var(--muted)] hover:text-[var(--danger)] transition"
                  >
                    <RotateCcw size={11} />
                    Reset schedule
                  </button>
                )}
              </div>
              <Sm2RatingBar
                compact
                showShortcuts={false}
                progress={activeProgress}
                onRate={(rating: Rating) => rateQuestion(activeEntry.question!.questionId, rating)}
              />
            </div>
          ) : activeEntry ? (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Concept Status
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(['TODO', 'LEARNING', 'MASTERED'] as ConceptStatus[]).map((st) => {
                  const current = (activeProgress?.status ?? 'TODO') as ConceptStatus;
                  const active = current === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setConceptStatus(activeEntry.id, st)}
                      className={`focus-ring py-1.5 rounded-lg border font-medium transition ${
                        active
                          ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                          : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)]'
                      }`}
                    >
                      {st === 'TODO' ? 'Todo' : st === 'LEARNING' ? 'Learning' : 'Done'}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5 pt-3 border-t border-[var(--border-subtle)]">
            <label
              htmlFor="study-notes"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]"
            >
              My Own Words (Notes)
            </label>
            <textarea
              id="study-notes"
              rows={6}
              value={draftNote}
              onChange={(e) => handleNoteChange(e.target.value)}
              onFocus={() => {
                noteFocusedRef.current = true;
              }}
              onBlur={() => {
                noteFocusedRef.current = false;
                if (noteTimerRef.current && activeKey) {
                  window.clearTimeout(noteTimerRef.current);
                  noteTimerRef.current = null;
                  saveNote(activeKey, activeType, draftNote);
                }
              }}
              placeholder="Summarize this answer in 2-4 sentences the way you'd say it live…"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs text-[var(--text)] placeholder:text-[var(--placeholder)] leading-relaxed focus-ring resize-y"
            />
            <div className="text-[11px] text-[var(--muted)]">Auto-saved to cache &amp; synced</div>
          </div>

          {activeEntry?.question?.rubric && activeEntry.question.rubric.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Key Points Rubric
              </div>
              <div className="space-y-1.5">
                {activeEntry.question.rubric.map((point, idx) => {
                  const checked = (activeNote?.checklist ?? []).includes(idx);
                  return (
                    <label
                      key={idx}
                      className="flex items-start gap-2 text-xs text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleChecklist(idx)}
                        className="mt-0.5 accent-[var(--primary)]"
                      />
                      <span className={checked ? 'line-through opacity-75' : ''}>{point}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {activeEntry?.question && (
            <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-2 gap-2">
              <Link
                to="/recall"
                className="focus-ring inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)] hover:border-[var(--primary)]"
              >
                <Layers size={13} />
                Recall
              </Link>
              <Link
                to={`/mock?item=${encodeURIComponent(activeEntry.question.questionId)}`}
                className="focus-ring inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)] hover:border-[var(--primary)]"
              >
                <Timer size={13} />
                Timed
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
