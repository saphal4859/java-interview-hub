import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Database,
  EyeOff,
  List,
  Search,
  Timer,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QuestionCard } from '../components/QuestionCard';
import { isQuestionDue } from '../shared/sm2';
import type { Concept, ConceptStatus, Difficulty, Question, Rating } from '../shared/types';
import { useApp } from '../store/AppContext';

type TopicFilter = 'all' | 'EASY' | 'MEDIUM' | 'HARD' | 'SCENARIO' | 'MCQ' | 'DUE' | 'SAVED';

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
    updateQuestionContent,
    logSession,
    isPreviewMode,
  } = useApp();

  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    paramTrackId ?? tracks[0]?.trackId ?? 'core-java',
  );
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [topicSearch, setTopicSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('all');
  const [selfTestMode, setSelfTestMode] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    if (paramTrackId && tracks.some((t) => t.trackId === paramTrackId)) {
      setSelectedTrackId(paramTrackId);
    }
  }, [paramTrackId, tracks]);

  const trackConcepts = useMemo(
    () => concepts.filter((c) => c.trackId === selectedTrackId),
    [concepts, selectedTrackId],
  );

  const questionsByConcept = useMemo(() => {
    const map = new Map<string, Question[]>();
    for (const q of questions) {
      if (q.status !== 'ACTIVE' || !q.conceptId) continue;
      const list = map.get(q.conceptId) ?? [];
      list.push(q);
      map.set(q.conceptId, list);
    }
    return map;
  }, [questions]);

  // Resolve active concept whether URL passed a conceptId OR a questionId
  const { activeConcept, highlightQuestionId } = useMemo(() => {
    if (paramItemId) {
      const decoded = decodeURIComponent(paramItemId);
      const exactConcept = concepts.find((c) => c.conceptId === decoded);
      if (exactConcept) {
        return { activeConcept: exactConcept, highlightQuestionId: null as string | null };
      }
      const exactQ = questions.find((q) => q.questionId === decoded);
      if (exactQ) {
        const parent = concepts.find((c) => c.conceptId === exactQ.conceptId);
        return { activeConcept: parent ?? trackConcepts[0], highlightQuestionId: exactQ.questionId };
      }
    }
    const firstWithQs = trackConcepts.find((c) => (questionsByConcept.get(c.conceptId)?.length ?? 0) > 0);
    return { activeConcept: firstWithQs ?? trackConcepts[0], highlightQuestionId: null as string | null };
  }, [paramItemId, concepts, questions, trackConcepts, questionsByConcept]);

  // Keep track selector synced when URL points to a question/concept on another track
  useEffect(() => {
    if (activeConcept && activeConcept.trackId !== selectedTrackId) {
      setSelectedTrackId(activeConcept.trackId);
    }
  }, [activeConcept, selectedTrackId]);

  // Scroll to highlighted question when deep-linked
  useEffect(() => {
    if (!highlightQuestionId) return;
    const t = window.setTimeout(() => {
      document.getElementById(`q-${highlightQuestionId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 80);
    return () => window.clearTimeout(t);
  }, [highlightQuestionId]);

  // Reset topic-level search/filter on topic change
  useEffect(() => {
    setTopicSearch('');
    setTopicFilter('all');
  }, [activeConcept?.conceptId]);

  const activeTrack = tracks.find((t) => t.trackId === (activeConcept?.trackId ?? selectedTrackId));
  const conceptIndex = activeConcept
    ? trackConcepts.findIndex((c) => c.conceptId === activeConcept.conceptId)
    : -1;

  const topicQuestions = useMemo(() => {
    if (!activeConcept) return [];
    return questionsByConcept.get(activeConcept.conceptId) ?? [];
  }, [activeConcept, questionsByConcept]);

  const filteredQuestions = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    const nowMs = Date.now();
    return topicQuestions.filter((item) => {
      const textMatch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.mentalModel.toLowerCase().includes(q) ||
        item.answerMarkdown.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));

      const p = progressMap[item.questionId];
      const filterMatch =
        topicFilter === 'all' ||
        ((topicFilter === 'EASY' || topicFilter === 'MEDIUM' || topicFilter === 'HARD') &&
          item.difficulty === (topicFilter as Difficulty)) ||
        (topicFilter === 'SCENARIO' && item.tags.some((t) => t.toLowerCase() === 'scenario')) ||
        (topicFilter === 'MCQ' && item.options.length > 0) ||
        (topicFilter === 'DUE' && isQuestionDue(p, nowMs)) ||
        (topicFilter === 'SAVED' && Boolean(p?.bookmarked));

      return textMatch && filterMatch;
    });
  }, [topicQuestions, topicSearch, topicFilter, progressMap]);

  const filteredSidebarGroups = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    const groups = new Map<string, Concept[]>();
    for (const c of trackConcepts) {
      if (q && !c.title.toLowerCase().includes(q) && !c.groupName.toLowerCase().includes(q)) {
        continue;
      }
      const list = groups.get(c.groupName) ?? [];
      list.push(c);
      groups.set(c.groupName, list);
    }
    return Array.from(groups.entries());
  }, [trackConcepts, sidebarSearch]);

  const goToConcept = (concept: Concept) => {
    setMobileDrawerOpen(false);
    navigate(`/study/${concept.trackId}/${encodeURIComponent(concept.conceptId)}`);
  };

  const handleTrackSwitch = (newTrackId: string) => {
    setSelectedTrackId(newTrackId);
    const list = concepts.filter((c) => c.trackId === newTrackId);
    const target = list.find((c) => (questionsByConcept.get(c.conceptId)?.length ?? 0) > 0) ?? list[0];
    if (target) navigate(`/study/${newTrackId}/${encodeURIComponent(target.conceptId)}`);
    else navigate(`/study/${newTrackId}`);
  };

  const conceptStatus = activeConcept
    ? ((progressMap[activeConcept.conceptId]?.status ?? 'TODO') as ConceptStatus)
    : 'TODO';

  const masteredCount = topicQuestions.filter(
    (q) => progressMap[q.questionId]?.status === 'MASTERED',
  ).length;
  const allLinkedMastered =
    topicQuestions.length > 0 && masteredCount === topicQuestions.length && conceptStatus !== 'MASTERED';

  const conceptDot = (c: Concept) => {
    const s = progressMap[c.conceptId]?.status;
    if (s === 'MASTERED') return 'bg-[var(--success)]';
    if (s === 'LEARNING') return 'bg-[var(--warning)]';
    return 'bg-[var(--border)]';
  };

  const filterPills: Array<{ id: TopicFilter; label: string }> = [
    { id: 'all', label: `All (${topicQuestions.length})` },
    { id: 'EASY', label: 'Easy' },
    { id: 'MEDIUM', label: 'Medium' },
    { id: 'HARD', label: 'Hard' },
    { id: 'SCENARIO', label: 'Scenario' },
    { id: 'MCQ', label: 'MCQ' },
    { id: 'DUE', label: 'Due' },
    { id: 'SAVED', label: 'Saved' },
  ];

  const sidebarContent = (
    <div className="flex flex-col gap-3 h-full">
      <div className="space-y-2">
        <label className="sr-only" htmlFor="study-track-select">
          Select track
        </label>
        <select
          id="study-track-select"
          value={selectedTrackId}
          onChange={(e) => handleTrackSwitch(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs font-semibold text-[var(--text)] focus-ring"
        >
          {tracks.map((t) => (
            <option key={t.trackId} value={t.trackId}>
              {t.sortOrder}. {t.title}
            </option>
          ))}
        </select>
        <div className="relative">
          <Search
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
          />
          <input
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Find a topic…"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-8 pr-2.5 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--placeholder)] focus-ring"
          />
        </div>
      </div>

      <div className="space-y-4 overflow-y-auto thin-scroll pr-1 flex-1 lg:max-h-[70vh] [-webkit-overflow-scrolling:touch]">
        {filteredSidebarGroups.map(([groupName, items]) => (
          <div key={groupName} className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] px-1.5">
              {groupName}
            </div>
            {items.map((c) => {
              const isActive = c.conceptId === activeConcept?.conceptId;
              const qCount = questionsByConcept.get(c.conceptId)?.length ?? 0;
              return (
                <button
                  key={c.conceptId}
                  type="button"
                  onClick={() => goToConcept(c)}
                  className={`focus-ring w-full text-left flex items-start gap-2 px-2.5 py-2 rounded-xl border text-xs transition ${
                    isActive
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--text)] font-medium'
                      : 'border-transparent text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${conceptDot(c)}`} />
                  <span className="flex-1 min-w-0 leading-snug">{c.title}</span>
                  {qCount > 0 && (
                    <span
                      className={`shrink-0 px-1.5 py-0.5 rounded-full font-mono text-[10px] font-semibold ${
                        isActive
                          ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'bg-[var(--surface-2)] text-[var(--primary)] border border-[var(--border)]'
                      }`}
                    >
                      {qCount}
                    </span>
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
      {/* Mobile topic drawer trigger */}
      <div className="lg:hidden flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="focus-ring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium"
        >
          <List size={14} />
          All Topics
        </button>
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setSelfTestMode(false)}
            className={`px-2.5 py-1 rounded-lg font-medium ${
              !selfTestMode ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'text-[var(--muted)]'
            }`}
          >
            Read
          </button>
          <button
            type="button"
            onClick={() => setSelfTestMode(true)}
            className={`px-2.5 py-1 rounded-lg font-medium ${
              selfTestMode ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'text-[var(--muted)]'
            }`}
          >
            Quiz
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileDrawerOpen(false)} />
          <div className="relative z-10 w-80 max-w-[88vw] bg-[var(--surface)] border-r border-[var(--border)] p-4 h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold">Topics</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 rounded-lg text-[var(--muted)]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 min-h-0">{sidebarContent}</div>
          </div>
        </div>
      )}

      {/* Clean 2-Pane Editorial Layout (Sidebar + Full Topic Reading Flow) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sticky top-20">
          {sidebarContent}
        </aside>

        <main className="lg:col-span-9 space-y-4 min-w-0">
          {!activeConcept ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted)]">
              Pick a topic from the sidebar to start reading and learning.
            </div>
          ) : (
            <>
              {/* Rich Topic Header */}
              <header className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]">
                      <Link to="/" className="hover:text-[var(--primary)]">
                        {activeTrack?.title}
                      </Link>
                      <span>/</span>
                      <span>{activeConcept.groupName}</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
                      {activeConcept.title}
                    </h1>
                  </div>

                  {/* Read & Learn vs Self-Test Switch */}
                  <div className="hidden sm:inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1 text-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelfTestMode(false)}
                      className={`focus-ring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition ${
                        !selfTestMode
                          ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <BookOpen size={13} />
                      Read &amp; Learn
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelfTestMode(true)}
                      className={`focus-ring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition ${
                        selfTestMode
                          ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <EyeOff size={13} />
                      Self-Test
                    </button>
                  </div>
                </div>

                {/* Concept Status + Stats */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-[var(--muted)] mr-1">Topic status:</span>
                    {(['TODO', 'LEARNING', 'MASTERED'] as ConceptStatus[]).map((st) => {
                      const active = conceptStatus === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setConceptStatus(activeConcept.conceptId, st)}
                          className={`focus-ring px-2.5 py-1 rounded-full border font-medium transition ${
                            active
                              ? st === 'MASTERED'
                                ? 'bg-[var(--success)] text-[var(--primary-fg)] border-[var(--success)]'
                                : st === 'LEARNING'
                                  ? 'bg-[var(--warning)] text-[var(--primary-fg)] border-[var(--warning)]'
                                  : 'bg-[var(--surface-2)] text-[var(--text)] border-[var(--border)]'
                              : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)]'
                          }`}
                        >
                          {st === 'TODO' ? 'Todo' : st === 'LEARNING' ? 'Learning' : 'Mastered'}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
                    <span className="font-mono">
                      <strong className="text-[var(--text)]">{topicQuestions.length}</strong>{' '}
                      {topicQuestions.length === 1 ? 'question' : 'questions'}
                    </span>
                    {topicQuestions.length > 0 && (
                      <span className="font-mono">
                        <strong className="text-[var(--success)]">{masteredCount}</strong> mastered
                      </span>
                    )}
                    {(activeConcept.defaultMode === 'DESIGN' ||
                      activeConcept.defaultMode === 'DSA') && (
                      <Link
                        to={`/mock?item=${encodeURIComponent(activeConcept.conceptId)}`}
                        className="focus-ring inline-flex items-center gap-1 text-[var(--primary)] font-medium hover:underline"
                      >
                        <Timer size={12} />
                        Timed Mock
                      </Link>
                    )}
                  </div>
                </div>

                {allLinkedMastered && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--success)]/40 bg-[var(--success-soft)] px-3.5 py-2.5 text-xs">
                    <span>
                      You&apos;ve mastered every question under <strong>{activeConcept.title}</strong>!
                    </span>
                    <button
                      type="button"
                      onClick={() => setConceptStatus(activeConcept.conceptId, 'MASTERED')}
                      className="focus-ring inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--success)] text-[var(--primary-fg)] font-semibold"
                    >
                      <Check size={12} />
                      Mark topic mastered
                    </button>
                  </div>
                )}
              </header>

              {/* Filter & Search Bar inside Topic */}
              {topicQuestions.length > 1 && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="relative sm:w-64">
                    <Search
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
                    />
                    <input
                      value={topicSearch}
                      onChange={(e) => setTopicSearch(e.target.value)}
                      placeholder="Search in this topic…"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--placeholder)] focus-ring"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto thin-scroll pb-0.5 whitespace-nowrap">
                    {filterPills.map((pill) => {
                      const active = topicFilter === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setTopicFilter(pill.id)}
                          className={`focus-ring shrink-0 px-2.5 py-1 rounded-full border text-xs font-medium transition ${
                            active
                              ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                              : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)]'
                          }`}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Question Stream OR Empty Shell */}
              {topicQuestions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-3">
                  <div className="text-sm font-semibold text-[var(--text)]">
                    No curated questions loaded for this topic yet
                  </div>
                  <p className="text-xs text-[var(--muted)] max-w-md mx-auto leading-relaxed">
                    Send this topic&apos;s questions in chat or paste a JSON batch in Manage, and
                    they&apos;ll appear right here in this clean reading view.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    {(activeConcept.defaultMode === 'DESIGN' ||
                      activeConcept.defaultMode === 'DSA') && (
                      <Link
                        to={`/mock?item=${encodeURIComponent(activeConcept.conceptId)}`}
                        className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold"
                      >
                        <Timer size={13} />
                        Practice in Timed Mock
                      </Link>
                    )}
                    <Link
                      to="/manage"
                      className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)] hover:border-[var(--primary)]"
                    >
                      <Database size={13} />
                      Open Bulk Import
                    </Link>
                  </div>
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-2.5">
                  <p className="text-xs text-[var(--muted)]">No questions match the current filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setTopicSearch('');
                      setTopicFilter('all');
                    }}
                    className="focus-ring px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold"
                  >
                    Show all {topicQuestions.length} questions
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuestions.map((q, idx) => (
                    <QuestionCard
                      key={q.questionId}
                      index={idx}
                      question={q}
                      selfTestMode={selfTestMode}
                      isPreviewMode={isPreviewMode}
                      progress={progressMap[q.questionId]}
                      note={notesMap[q.questionId]}
                      highlighted={highlightQuestionId === q.questionId}
                      onRate={(rating: Rating) => rateQuestion(q.questionId, rating)}
                      onResetSchedule={() => resetQuestionSchedule(q.questionId)}
                      onToggleBookmark={() => toggleBookmark(q.questionId, 'QUESTION')}
                      onSaveNote={(content, checklist) =>
                        saveNote(q.questionId, 'QUESTION', content, checklist)
                      }
                      onUpdateQuestion={(patch) => updateQuestionContent(q.questionId, patch)}
                      onMcqAttempt={(selectedAnswers, isCorrect) =>
                        logSession({
                          itemKey: q.questionId,
                          mode: 'QUIZ',
                          rating: isCorrect ? 'GOOD' : 'AGAIN',
                          durationSec: 0,
                          selectedAnswers,
                          isCorrect,
                          notesSnapshot: '',
                        })
                      }
                    />
                  ))}
                </div>
              )}

              {/* Prev / Next Topic Footer */}
              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  disabled={conceptIndex <= 0}
                  onClick={() => conceptIndex > 0 && goToConcept(trackConcepts[conceptIndex - 1])}
                  className="focus-ring inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium disabled:opacity-40 hover:border-[var(--primary)] transition shrink-0"
                >
                  <ArrowLeft size={14} />
                  <span className="sm:hidden">Prev</span>
                  <span className="hidden sm:inline">Previous Topic</span>
                </button>
                <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {conceptIndex >= 0 ? `${conceptIndex + 1} / ${trackConcepts.length}` : ''}
                </span>
                <button
                  type="button"
                  disabled={conceptIndex < 0 || conceptIndex >= trackConcepts.length - 1}
                  onClick={() =>
                    conceptIndex >= 0 &&
                    conceptIndex < trackConcepts.length - 1 &&
                    goToConcept(trackConcepts[conceptIndex + 1])
                  }
                  className="focus-ring inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium disabled:opacity-40 hover:border-[var(--primary)] transition shrink-0"
                >
                  <span className="sm:hidden">Next</span>
                  <span className="hidden sm:inline">Next Topic</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
