import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  Circle,
  Flag,
  PlayCircle,
  Search,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { KafkaPipeline } from '../components/KafkaPipeline';
import { useApp } from '../store/AppContext';
import type { Concept, ConceptStatus, Question } from '../shared/types';

type FilterChip = 'all' | 'todo' | 'learning' | 'mastered' | 'questions' | 'bookmarked';

const NEXT_STATUS: Record<ConceptStatus, ConceptStatus> = {
  TODO: 'LEARNING',
  LEARNING: 'MASTERED',
  MASTERED: 'TODO',
};

export function RoadmapPage() {
  const { tracks, concepts, questions, progressMap, stats, setConceptStatus } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterChip>('all');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['core-java']));

  const query = search.trim().toLowerCase();

  const questionsByConcept = useMemo(() => {
    const map = new Map<string, Question[]>();
    for (const q of questions) {
      if (q.status !== 'ACTIVE' || !q.conceptId) continue;
      const arr = map.get(q.conceptId) ?? [];
      arr.push(q);
      map.set(q.conceptId, arr);
    }
    return map;
  }, [questions]);

  const conceptStatusOf = (c: Concept): ConceptStatus => {
    const p = progressMap[c.conceptId];
    if (p?.status === 'MASTERED' || p?.status === 'LEARNING' || p?.status === 'TODO') {
      return p.status;
    }
    return 'TODO';
  };

  const trackProgress = (trackId: string) => {
    const list = concepts.filter((c) => c.trackId === trackId);
    const done = list.filter((c) => conceptStatusOf(c) === 'MASTERED').length;
    const learning = list.filter((c) => conceptStatusOf(c) === 'LEARNING').length;
    const pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
    return { total: list.length, done, learning, pct };
  };

  const totalConcepts = concepts.length;
  const totalMastered = concepts.filter((c) => conceptStatusOf(c) === 'MASTERED').length;
  const overallPct = totalConcepts > 0 ? Math.round((totalMastered / totalConcepts) * 100) : 0;

  const weakestHighest = useMemo(() => {
    const highest = tracks.filter((t) => t.priority === 'HIGHEST');
    if (highest.length === 0) return null;
    return [...highest]
      .map((t) => ({ track: t, ...trackProgress(t.trackId) }))
      .sort((a, b) => a.pct - b.pct || a.track.sortOrder - b.track.sortOrder)[0];
  }, [tracks, concepts, progressMap]);

  const filteredTracks = useMemo(() => {
    return tracks
      .map((track) => {
        const trackMatches =
          !query ||
          track.title.toLowerCase().includes(query) ||
          track.subtitle.toLowerCase().includes(query);

        const groupMap = new Map<string, Concept[]>();
        for (const c of concepts) {
          if (c.trackId !== track.trackId) continue;
          const status = conceptStatusOf(c);
          const linked = questionsByConcept.get(c.conceptId) ?? [];
          const isBookmarked =
            Boolean(progressMap[c.conceptId]?.bookmarked) ||
            linked.some((q) => Boolean(progressMap[q.questionId]?.bookmarked));

          const qMatches =
            trackMatches ||
            c.groupName.toLowerCase().includes(query) ||
            c.title.toLowerCase().includes(query) ||
            linked.some((q) => q.question.toLowerCase().includes(query));

          const chipMatches =
            filter === 'all' ||
            (filter === 'todo' && status === 'TODO') ||
            (filter === 'learning' && status === 'LEARNING') ||
            (filter === 'mastered' && status === 'MASTERED') ||
            (filter === 'questions' && linked.length > 0) ||
            (filter === 'bookmarked' && isBookmarked);

          if (!qMatches || !chipMatches) continue;
          const list = groupMap.get(c.groupName) ?? [];
          list.push(c);
          groupMap.set(c.groupName, list);
        }

        const groups = Array.from(groupMap.entries()).map(([name, items]) => ({ name, items }));
        const shownCount = groups.reduce((acc, g) => acc + g.items.length, 0);
        return { track, groups, shownCount, progress: trackProgress(track.trackId) };
      })
      .filter((t) => t.shownCount > 0);
  }, [tracks, concepts, progressMap, questionsByConcept, query, filter]);

  const toggleTrack = (trackId: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) next.delete(trackId);
      else next.add(trackId);
      return next;
    });
  };

  const allExpanded =
    filteredTracks.length > 0 && filteredTracks.every(({ track }) => expanded.has(track.trackId));

  const toggleAll = () => {
    setExpanded((prev) => {
      const next = new Set(prev);
      for (const { track } of filteredTracks) {
        if (allExpanded) next.delete(track.trackId);
        else next.add(track.trackId);
      }
      return next;
    });
  };

  const jumpToTrack = (trackId: string) => {
    setExpanded((prev) => new Set(prev).add(trackId));
    document.getElementById(`track-${trackId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const circumference = 2 * Math.PI * 34;
  const dashOffset = circumference * (1 - overallPct / 100);

  const chips: Array<{ id: FilterChip; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'todo', label: 'Todo' },
    { id: 'learning', label: 'Learning' },
    { id: 'mastered', label: 'Mastered' },
    { id: 'questions', label: 'Has Questions' },
    { id: 'bookmarked', label: 'Bookmarked' },
  ];

  return (
    <div className="space-y-5">
      {/* Hero Readiness Panel */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            <Sparkles size={13} />
            Backend Interview Command Center
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[var(--text)]">
            Master Java, Spring Boot &amp; Microservices step by step.
          </h1>
          <p className="text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
            {tracks.length} structured tracks with active recall, layered study notes, SM-2 spaced repetition,
            and timed HLD/LLD mock rounds — synced with your Google Sheet.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {stats.dueCount > 0 ? (
              <Link
                to="/recall"
                className="focus-ring inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold hover:opacity-90 transition"
              >
                <PlayCircle size={15} />
                Start Daily Review ({stats.dueCount} due)
              </Link>
            ) : (
              <Link
                to="/study"
                className="focus-ring inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold hover:opacity-90 transition"
              >
                Open Study Studio
                <ArrowRight size={14} />
              </Link>
            )}
            <Link
              to="/mock"
              className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-xs font-medium text-[var(--text)] hover:border-[var(--primary)] transition"
            >
              <Timer size={14} />
              Timed Mock
            </Link>
          </div>
        </div>

        {/* Readiness Ring + Quick Metrics */}
        <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1 lg:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 flex items-center gap-4">
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="6"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-semibold font-mono tabular-nums">{overallPct}%</span>
              </div>
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs text-[var(--muted)]">Curriculum Mastery</div>
              <div className="text-sm font-semibold font-mono tabular-nums">
                {totalMastered} / {totalConcepts}
              </div>
              <div className="text-xs text-[var(--muted)]">
                Reviewed today: <strong className="text-[var(--text)]">{stats.todayCount}</strong>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-0.5">
            <div className="text-xs text-[var(--muted)]">Active Streak</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[var(--warning)]">
              {stats.streak} {stats.streak === 1 ? 'day' : 'days'}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-0.5 min-w-0">
            <div className="text-xs text-[var(--muted)]">Focus Next</div>
            {weakestHighest ? (
              <button
                type="button"
                onClick={() => jumpToTrack(weakestHighest.track.trackId)}
                className="focus-ring text-left text-xs font-semibold text-[var(--primary)] hover:underline truncate block w-full"
              >
                {weakestHighest.track.title} ({weakestHighest.pct}%)
              </button>
            ) : (
              <div className="text-xs font-semibold">—</div>
            )}
          </div>
        </div>
      </section>

      {/* Track Horizontal Jump Rail */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            {tracks.length} Learning Tracks
          </div>
          <button
            type="button"
            onClick={toggleAll}
            className="focus-ring text-xs font-medium text-[var(--primary)] hover:underline"
          >
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
        <div className="overflow-x-auto thin-scroll pb-1">
          <div className="flex items-center gap-2 min-w-max">
            {tracks.map((track, idx) => {
              const p = trackProgress(track.trackId);
              const isFull = p.total > 0 && p.pct === 100;
              return (
                <button
                  key={track.trackId}
                  type="button"
                  onClick={() => jumpToTrack(track.trackId)}
                  className={`focus-ring group flex items-center gap-2 px-3 py-2 rounded-xl border text-xs transition ${
                    isFull
                      ? 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]'
                      : p.done > 0 || p.learning > 0
                        ? 'border-[var(--primary)]/60 bg-[var(--primary-soft)] text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--primary)] hover:text-[var(--text)]'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full border border-current/30 flex items-center justify-center font-mono text-[11px] font-semibold">
                    {isFull ? <Check size={12} /> : String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-medium">{track.shortName}</span>
                  <span className="font-mono text-[11px] opacity-75">{p.pct}%</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search concepts, tracks, or questions…"
            aria-label="Search roadmap concepts"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--placeholder)] focus-ring"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto thin-scroll pb-1 whitespace-nowrap">
          {chips.map((c) => {
            const active = filter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilter(c.id)}
                className={`focus-ring shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                    : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)]'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Track Accordions */}
      {filteredTracks.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[var(--text)]">No matching concepts.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="focus-ring px-3.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTracks.map(({ track, groups, shownCount, progress }) => {
            const isOpen = expanded.has(track.trackId);
            const trackIdx = tracks.findIndex((t) => t.trackId === track.trackId);
            return (
              <article
                key={track.trackId}
                id={`track-${track.trackId}`}
                className={`scroll-mt-24 rounded-2xl border bg-[var(--surface)] overflow-hidden transition ${
                  isOpen ? 'border-[var(--primary)]/50' : 'border-[var(--border)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTrack(track.trackId)}
                  aria-expanded={isOpen}
                  className="focus-ring w-full p-4 sm:p-5 flex items-start sm:items-center gap-3.5 text-left hover:bg-[var(--surface-2)]/40 transition"
                >
                  <div className="w-9 h-9 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center font-mono text-xs font-semibold text-[var(--muted)] shrink-0">
                    {String(trackIdx + 1).padStart(2, '0')}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-[var(--text)]">{track.title}</h2>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          track.priority === 'HIGHEST'
                            ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                            : 'bg-[var(--warning-soft)] text-[var(--warning)]'
                        }`}
                      >
                        {track.priority === 'HIGHEST' ? 'Highest priority' : 'High priority'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)]">{track.subtitle}</p>
                    <div className="pt-1.5 flex items-center gap-3 max-w-md">
                      <div className="flex-1 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--primary)] transition-all duration-300"
                          style={{ width: `${progress.pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[var(--muted)] shrink-0">
                        {progress.done}/{progress.total} ({progress.pct}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-center">
                    <span className="hidden sm:inline text-xs text-[var(--muted)] font-mono">
                      {shownCount} shown
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-[var(--muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-5 pt-2 sm:px-5 space-y-4 border-t border-[var(--border-subtle)]">
                    {track.highlight && (
                      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--warning)]/40 bg-[var(--warning-soft)] px-3.5 py-2.5 text-xs text-[var(--text)]">
                        <Flag size={14} className="text-[var(--warning)] shrink-0 mt-0.5" />
                        <span>{track.highlight}</span>
                      </div>
                    )}
                    {track.pipeline && <KafkaPipeline pipeline={track.pipeline} />}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {groups.map((group) => (
                        <section
                          key={group.name}
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-subtle)]">
                            <h3 className="text-xs font-semibold text-[var(--text)]">{group.name}</h3>
                            <span className="text-[11px] font-mono text-[var(--muted)]">
                              {group.items.length}
                            </span>
                          </div>
                          <ul className="space-y-1">
                            {group.items.map((c) => {
                              const status = conceptStatusOf(c);
                              const linked = questionsByConcept.get(c.conceptId) ?? [];
                              const masteredQs = linked.filter(
                                (q) => progressMap[q.questionId]?.status === 'MASTERED',
                              ).length;
                              const isBm = Boolean(progressMap[c.conceptId]?.bookmarked);
                              const canOfferMaster =
                                linked.length > 0 && masteredQs === linked.length && status !== 'MASTERED';

                              return (
                                <li
                                  key={c.conceptId}
                                  className="flex items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-[var(--surface)] transition group/item"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setConceptStatus(c.conceptId, NEXT_STATUS[status])}
                                    aria-label={`Status: ${status}. Click to cycle status for ${c.title}`}
                                    title={`Status: ${status} (click to cycle)`}
                                    className="focus-ring mt-0.5 shrink-0"
                                  >
                                    {status === 'MASTERED' ? (
                                      <span className="w-4 h-4 rounded-full bg-[var(--success)] text-[var(--primary-fg)] flex items-center justify-center">
                                        <Check size={11} strokeWidth={3} />
                                      </span>
                                    ) : status === 'LEARNING' ? (
                                      <span className="w-4 h-4 rounded-full border-2 border-[var(--warning)] bg-[var(--warning-soft)] flex items-center justify-center">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--warning)]" />
                                      </span>
                                    ) : (
                                      <Circle size={16} className="text-[var(--border)] group-hover/item:text-[var(--muted)]" />
                                    )}
                                  </button>

                                  <div className="flex-1 min-w-0 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                                    <Link
                                      to={`/study/${track.trackId}/${encodeURIComponent(c.conceptId)}`}
                                      className={`focus-ring text-xs leading-snug hover:text-[var(--primary)] transition ${
                                        status === 'MASTERED'
                                          ? 'text-[var(--muted)] line-through decoration-[var(--border)]'
                                          : 'text-[var(--text)]'
                                      }`}
                                    >
                                      {c.title}
                                    </Link>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {isBm && (
                                        <Bookmark
                                          size={11}
                                          className="fill-[var(--warning)] text-[var(--warning)]"
                                        />
                                      )}
                                      {(c.defaultMode === 'DESIGN' || c.defaultMode === 'DSA') && (
                                        <Link
                                          to={`/mock?item=${encodeURIComponent(c.conceptId)}`}
                                          className="focus-ring px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted)] hover:text-[var(--primary)] text-[10px] font-medium"
                                          title="Open Timed Mock"
                                        >
                                          Mock
                                        </Link>
                                      )}
                                      {linked.length > 0 && (
                                        <Link
                                          to={`/study/${track.trackId}/${encodeURIComponent(c.conceptId)}`}
                                          className="focus-ring px-1.5 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] font-mono text-[10px] font-medium"
                                          title="Open all questions for this topic"
                                        >
                                          {masteredQs}/{linked.length} Q
                                        </Link>
                                      )}
                                      {canOfferMaster && (
                                        <button
                                          type="button"
                                          onClick={() => setConceptStatus(c.conceptId, 'MASTERED')}
                                          className="focus-ring px-1.5 py-0.5 rounded bg-[var(--success-soft)] text-[var(--success)] text-[10px] font-semibold"
                                        >
                                          Mark mastered
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </section>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
