import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  UnauthorizedError,
  fetchBootstrap,
  fetchHealth,
  logoutSession,
  postImportQuestions,
  postSync,
  submitPassphrase,
} from '../lib/api';
import {
  coalesceOutbox,
  countOutboxItems,
  loadCache,
  loadOutbox,
  loadTheme,
  saveCache,
  saveOutbox,
  saveTheme,
  subtractOutbox,
  type OutboxQueue,
} from '../lib/storage';
import { SEED_CONCEPTS, SEED_TRACKS } from '../shared/curriculum';
import { SEED_QUESTIONS } from '../shared/seedQuestions';
import { computeStats, pickNewerRecord } from '../shared/sheetsCodec';
import { isQuestionDue, DEFAULT_EASE_FACTOR, resetSchedule, reviewCard } from '../shared/sm2';
import type {
  BootstrapPayload,
  Concept,
  ConceptStatus,
  DashboardStats,
  ItemType,
  NoteRow,
  ProgressRow,
  Question,
  Rating,
  SessionRow,
  StudyMode,
  SyncPayload,
  Track,
} from '../shared/types';

export type SyncStatus = 'idle' | 'loading' | 'syncing' | 'synced' | 'offline' | 'preview' | 'error';

export type QuestionContentPatch = Pick<
  Question,
  'hint' | 'mentalModel' | 'answerMarkdown' | 'codeSnippet' | 'codeLang'
>;

const LAST_Q_EDIT_KEY = 'jh_last_q_edit_at';
const PREVIEW_Q_EDITS_KEY = 'jh_preview_q_edits_v1';

function loadPreviewQuestionEdits(): Record<string, QuestionContentPatch & { updatedAt: string }> {
  try {
    const raw = localStorage.getItem(PREVIEW_Q_EDITS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, QuestionContentPatch & { updatedAt: string }>;
  } catch {
    return {};
  }
}

function savePreviewQuestionEdit(questionId: string, patch: QuestionContentPatch, updatedAt: string): void {
  try {
    const current = loadPreviewQuestionEdits();
    current[questionId] = { ...patch, updatedAt };
    localStorage.setItem(PREVIEW_Q_EDITS_KEY, JSON.stringify(current));
  } catch {
    // ignore storage quota errors
  }
}

interface AppContextValue {
  tracks: Track[];
  concepts: Concept[];
  questions: Question[];
  progressMap: Record<string, ProgressRow>;
  notesMap: Record<string, NoteRow>;
  recentSessions: SessionRow[];
  stats: DashboardStats;
  syncStatus: SyncStatus;
  pendingCount: number;
  lastSyncedAt: string | null;
  lastError: string | null;
  authRequired: boolean;
  isAuthenticated: boolean;
  authChecked: boolean;
  isPreviewMode: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setConceptStatus: (conceptId: string, status: ConceptStatus) => void;
  rateQuestion: (
    questionId: string,
    rating: Rating,
    durationSec?: number,
    notesSnapshot?: string,
    mode?: StudyMode,
  ) => void;
  resetQuestionSchedule: (questionId: string) => void;
  toggleBookmark: (itemKey: string, itemType: ItemType) => void;
  saveNote: (
    itemKey: string,
    itemType: ItemType,
    contentMarkdown: string,
    checklist?: number[],
  ) => void;
  appendToNote: (itemKey: string, itemType: ItemType, text: string) => void;
  updateQuestionContent: (
    questionId: string,
    patch: QuestionContentPatch,
  ) => Promise<{ savedToSheet: boolean }>;
  logSession: (
    session: Omit<SessionRow, 'sessionId' | 'createdAt'>,
  ) => void;
  syncNow: (fresh?: boolean) => Promise<void>;
  unlock: (key: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAfterImport: () => Promise<void>;
  exportBackupJson: () => string;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeSeedPayload(): BootstrapPayload {
  return {
    tracks: SEED_TRACKS,
    concepts: SEED_CONCEPTS,
    questions: SEED_QUESTIONS,
    progress: [],
    notes: [],
    recentSessions: [],
    stats: computeStats([], {}, SEED_QUESTIONS),
    syncedAt: new Date().toISOString(),
  };
}

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function arrayToMap<T extends { itemKey: string }>(items: T[]): Record<string, T> {
  const out: Record<string, T> = {};
  for (const item of items) out[item.itemKey] = item;
  return out;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialCache = useMemo(() => loadCache() ?? makeSeedPayload(), []);
  const initialOutbox = useMemo(() => loadOutbox(), []);

  const [tracks, setTracks] = useState<Track[]>(initialCache.tracks);
  const [concepts, setConcepts] = useState<Concept[]>(initialCache.concepts);
  const [questions, setQuestions] = useState<Question[]>(initialCache.questions);
  const [progressMap, setProgressMap] = useState<Record<string, ProgressRow>>(() => {
    const base = arrayToMap(initialCache.progress);
    for (const [k, v] of Object.entries(initialOutbox.progress)) {
      if (pickNewerRecord(base[k], v) === 'APPLY') base[k] = v;
    }
    return base;
  });
  const [notesMap, setNotesMap] = useState<Record<string, NoteRow>>(() => {
    const base = arrayToMap(initialCache.notes);
    for (const [k, v] of Object.entries(initialOutbox.notes)) {
      if (pickNewerRecord(base[k], v) === 'APPLY') base[k] = v;
    }
    return base;
  });
  const [recentSessions, setRecentSessions] = useState<SessionRow[]>(() => {
    const seen = new Set(initialCache.recentSessions.map((s) => s.sessionId));
    const merged = [
      ...initialOutbox.sessions.filter((s) => !seen.has(s.sessionId)),
      ...initialCache.recentSessions,
    ];
    return merged.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 50);
  });

  const [outbox, setOutbox] = useState<OutboxQueue>(initialOutbox);
  const outboxRef = useRef<OutboxQueue>(initialOutbox);
  const progressRef = useRef<Record<string, ProgressRow>>(progressMap);
  const notesRef = useRef<Record<string, NoteRow>>(notesMap);
  progressRef.current = progressMap;
  notesRef.current = notesMap;

  const [serverStats, setServerStats] = useState<DashboardStats | null>(initialCache.stats ?? null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('loading');
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [authRequired, setAuthRequired] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(initialCache.syncedAt ?? null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  const flushTimerRef = useRef<number | null>(null);
  const isPreviewRef = useRef<boolean>(false);
  const flushPromiseRef = useRef<Promise<void> | null>(null);

  // Apply theme class to document root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  // Persist localStorage cache whenever core data changes
  useEffect(() => {
    const stats = computeStats(recentSessions, progressMap, questions);
    saveCache({
      tracks,
      concepts,
      questions,
      progress: Object.values(progressMap),
      notes: Object.values(notesMap),
      recentSessions,
      stats,
      syncedAt: lastSyncedAt ?? new Date().toISOString(),
    });
  }, [tracks, concepts, questions, progressMap, notesMap, recentSessions, lastSyncedAt]);

  const flushOutbox = useCallback(async (keepalive = false): Promise<void> => {
    if (isPreviewRef.current) return;
    if (flushPromiseRef.current) {
      await flushPromiseRef.current;
      if (countOutboxItems(outboxRef.current) > 0 && !keepalive) {
        await flushOutbox(false);
      }
      return;
    }

    const snapshot = outboxRef.current;
    if (countOutboxItems(snapshot) === 0) return;

    const run = (async () => {
      setSyncStatus('syncing');
      setLastError(null);
      try {
        const payload: SyncPayload = {
          progress: Object.values(snapshot.progress),
          notes: Object.values(snapshot.notes),
          sessions: snapshot.sessions,
        };
        const res = await postSync(payload, keepalive);
        const remaining = subtractOutbox(outboxRef.current, snapshot);
        outboxRef.current = remaining;
        setOutbox(remaining);
        saveOutbox(remaining);
        setLastSyncedAt(res.syncedAt);
        if (countOutboxItems(remaining) > 0) {
          if (flushTimerRef.current) window.clearTimeout(flushTimerRef.current);
          flushTimerRef.current = window.setTimeout(() => {
            void flushOutbox(false);
          }, 500);
          setSyncStatus('syncing');
        } else {
          setSyncStatus('synced');
        }
      } catch (err) {
        if (err instanceof UnauthorizedError) {
          setAuthRequired(true);
          setIsAuthenticated(false);
          setSyncStatus('error');
        } else {
          setLastError(err instanceof Error ? err.message : 'Sync failed');
          setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
        }
      } finally {
        flushPromiseRef.current = null;
      }
    })();

    flushPromiseRef.current = run;
    await run;
  }, []);

  const scheduleFlush = useCallback(
    (patch: SyncPayload) => {
      const next = coalesceOutbox(outboxRef.current, patch);
      outboxRef.current = next;
      setOutbox(next);
      saveOutbox(next);
      if (isPreviewRef.current) return;

      if (flushTimerRef.current) window.clearTimeout(flushTimerRef.current);
      flushTimerRef.current = window.setTimeout(() => {
        void flushOutbox(false);
      }, 1500);
    },
    [flushOutbox],
  );

  const loadRemoteBootstrap = useCallback(async (fresh = false) => {
    setSyncStatus('loading');
    setLastError(null);
    try {
      const healthResult = await fetchHealth();
      if (healthResult.kind === 'preview') {
        isPreviewRef.current = true;
        setIsPreviewMode(true);
        // Always show latest bundled curriculum & Q&A bank in local preview while preserving saved progress/notes/edits
        const localEdits = loadPreviewQuestionEdits();
        const mergedQuestions =
          Object.keys(localEdits).length > 0
            ? SEED_QUESTIONS.map((q) => {
                const edit = localEdits[q.questionId];
                return edit ? { ...q, ...edit } : q;
              })
            : SEED_QUESTIONS;
        setTracks(SEED_TRACKS);
        setConcepts(SEED_CONCEPTS);
        setQuestions(mergedQuestions);
        setAuthRequired(false);
        setIsAuthenticated(true);
        setAuthChecked(true);
        setSyncStatus('preview');
        return;
      }
      if (healthResult.kind === 'error') {
        isPreviewRef.current = false;
        setIsPreviewMode(false);
        setAuthChecked(true);
        setLastError(healthResult.message);
        setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
        return;
      }

      const health = healthResult.data;
      setAuthRequired(health.authRequired);
      setIsAuthenticated(health.authenticated);
      setAuthChecked(true);

      isPreviewRef.current = false;
      setIsPreviewMode(false);

      if (health.authRequired && !health.authenticated) {
        setSyncStatus('idle');
        return;
      }

      // Push any pending offline edits before pulling latest
      if (countOutboxItems(outboxRef.current) > 0) {
        await flushOutbox(false);
      }

      // Bypass Vercel's 60s static cache if the user recently edited a question
      let shouldBypassCache = fresh;
      if (!shouldBypassCache) {
        try {
          const lastEdit = Number(localStorage.getItem(LAST_Q_EDIT_KEY) || '0');
          if (lastEdit > 0 && Date.now() - lastEdit < 90_000) {
            shouldBypassCache = true;
          }
        } catch {
          // ignore storage access issues
        }
      }

      const data = await fetchBootstrap(shouldBypassCache);
      setTracks(data.tracks.length > 0 ? data.tracks : SEED_TRACKS);
      setConcepts(data.concepts.length > 0 ? data.concepts : SEED_CONCEPTS);
      setQuestions(data.questions);
      setServerStats(data.stats);

      setProgressMap(() => {
        const merged = arrayToMap(data.progress);
        for (const [k, v] of Object.entries(outboxRef.current.progress)) {
          if (pickNewerRecord(merged[k], v) === 'APPLY') merged[k] = v;
        }
        progressRef.current = merged;
        return merged;
      });
      setNotesMap(() => {
        const merged = arrayToMap(data.notes);
        for (const [k, v] of Object.entries(outboxRef.current.notes)) {
          if (pickNewerRecord(merged[k], v) === 'APPLY') merged[k] = v;
        }
        notesRef.current = merged;
        return merged;
      });
      setRecentSessions(() => {
        const seen = new Set(data.recentSessions.map((s) => s.sessionId));
        return [
          ...outboxRef.current.sessions.filter((s) => !seen.has(s.sessionId)),
          ...data.recentSessions,
        ]
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
          .slice(0, 50);
      });
      setLastSyncedAt(data.syncedAt);
      setSyncStatus('synced');
    } catch (err) {
      setAuthChecked(true);
      if (err instanceof UnauthorizedError) {
        setAuthRequired(true);
        setIsAuthenticated(false);
      } else {
        setLastError(err instanceof Error ? err.message : 'Unable to reach server');
        setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
      }
    }
  }, [flushOutbox]);

  useEffect(() => {
    void loadRemoteBootstrap(false);
  }, [loadRemoteBootstrap]);

  // Flush pending mutations cleanly on page hide / tab close (using keepalive fetch, never sendBeacon)
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        void flushOutbox(true);
      }
    };
    const onPageHide = () => {
      void flushOutbox(true);
    };
    const onOnline = () => {
      if (!isPreviewRef.current && countOutboxItems(outboxRef.current) > 0) {
        void flushOutbox(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('online', onOnline);
      if (flushTimerRef.current) window.clearTimeout(flushTimerRef.current);
    };
  }, [flushOutbox]);

  const setConceptStatus = useCallback(
    (conceptId: string, status: ConceptStatus) => {
      const now = new Date().toISOString();
      const existing = progressRef.current[conceptId];
      const next: ProgressRow = {
        itemKey: conceptId,
        itemType: 'CONCEPT',
        status,
        confidence: status === 'MASTERED' ? 4 : status === 'LEARNING' ? 2 : 0,
        easeFactor: existing?.easeFactor ?? DEFAULT_EASE_FACTOR,
        intervalDays: existing?.intervalDays ?? 0,
        repetitions: existing?.repetitions ?? 0,
        dueAt: existing?.dueAt ?? '',
        lastReviewedAt: now,
        bookmarked: existing?.bookmarked ?? false,
        updatedAt: now,
      };
      progressRef.current = { ...progressRef.current, [conceptId]: next };
      setProgressMap(progressRef.current);
      scheduleFlush({ progress: [next] });
    },
    [scheduleFlush],
  );

  const rateQuestion = useCallback(
    (
      questionId: string,
      rating: Rating,
      durationSec = 0,
      notesSnapshot = '',
      mode: StudyMode = 'RECALL',
    ) => {
      const now = new Date().toISOString();
      const next = reviewCard(progressRef.current[questionId], questionId, rating, now);
      const session: SessionRow = {
        sessionId: makeUuid(),
        itemKey: questionId,
        mode,
        rating,
        durationSec,
        selectedAnswers: [],
        isCorrect: null,
        notesSnapshot,
        createdAt: now,
      };
      progressRef.current = { ...progressRef.current, [questionId]: next };
      setProgressMap(progressRef.current);
      setRecentSessions((list) => [session, ...list].slice(0, 50));
      scheduleFlush({ progress: [next], sessions: [session] });
    },
    [scheduleFlush],
  );

  const resetQuestionSchedule = useCallback(
    (questionId: string) => {
      const existing = progressRef.current[questionId];
      const next = resetSchedule(questionId, existing?.bookmarked ?? false, new Date().toISOString());
      progressRef.current = { ...progressRef.current, [questionId]: next };
      setProgressMap(progressRef.current);
      scheduleFlush({ progress: [next] });
    },
    [scheduleFlush],
  );

  const toggleBookmark = useCallback(
    (itemKey: string, itemType: ItemType) => {
      const now = new Date().toISOString();
      const existing = progressRef.current[itemKey];
      const next: ProgressRow = existing
        ? { ...existing, bookmarked: !existing.bookmarked, updatedAt: now }
        : {
            itemKey,
            itemType,
            status: itemType === 'CONCEPT' ? 'TODO' : 'NEW',
            confidence: 0,
            easeFactor: DEFAULT_EASE_FACTOR,
            intervalDays: 0,
            repetitions: 0,
            dueAt: '',
            lastReviewedAt: '',
            bookmarked: true,
            updatedAt: now,
          };
      progressRef.current = { ...progressRef.current, [itemKey]: next };
      setProgressMap(progressRef.current);
      scheduleFlush({ progress: [next] });
    },
    [scheduleFlush],
  );

  const saveNote = useCallback(
    (itemKey: string, itemType: ItemType, contentMarkdown: string, checklist?: number[]) => {
      const now = new Date().toISOString();
      const existing = notesRef.current[itemKey];
      const next: NoteRow = {
        itemKey,
        itemType,
        contentMarkdown,
        checklist: checklist ?? existing?.checklist ?? [],
        updatedAt: now,
      };
      notesRef.current = { ...notesRef.current, [itemKey]: next };
      setNotesMap(notesRef.current);
      scheduleFlush({ notes: [next] });
    },
    [scheduleFlush],
  );

  const appendToNote = useCallback(
    (itemKey: string, itemType: ItemType, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const existing = notesRef.current[itemKey]?.contentMarkdown ?? '';
      const combined = existing.trim() ? `${existing.trim()}\n\n---\n${trimmed}` : trimmed;
      saveNote(itemKey, itemType, combined);
    },
    [saveNote],
  );

  const logSession = useCallback(
    (partial: Omit<SessionRow, 'sessionId' | 'createdAt'>) => {
      const session: SessionRow = {
        ...partial,
        sessionId: makeUuid(),
        createdAt: new Date().toISOString(),
      };
      setRecentSessions((list) => [session, ...list].slice(0, 50));
      scheduleFlush({ sessions: [session] });
    },
    [scheduleFlush],
  );

  const updateQuestionContent = useCallback(
    async (questionId: string, patch: QuestionContentPatch): Promise<{ savedToSheet: boolean }> => {
      const existing = questions.find((q) => q.questionId === questionId);
      if (!existing) {
        throw new Error(`Question "${questionId}" not found.`);
      }
      const now = new Date().toISOString();
      const updated: Question = {
        ...existing,
        ...patch,
        updatedAt: now,
      };

      if (isPreviewRef.current) {
        savePreviewQuestionEdit(questionId, patch, now);
        setQuestions((prev) => prev.map((q) => (q.questionId === questionId ? updated : q)));
        return { savedToSheet: false };
      }

      setSyncStatus('syncing');
      setLastError(null);
      try {
        const res = await postImportQuestions({
          questions: [updated],
          mode: 'upsert',
        });
        if (res.errors.length > 0) {
          const msg = res.errors.map((e) => e.message).join('; ');
          setLastError(msg);
          setSyncStatus('error');
          throw new Error(msg);
        }
        try {
          localStorage.setItem(LAST_Q_EDIT_KEY, String(Date.now()));
        } catch {
          // ignore storage errors
        }
        setQuestions((prev) => prev.map((q) => (q.questionId === questionId ? updated : q)));
        setLastSyncedAt(now);
        setSyncStatus('synced');
        return { savedToSheet: true };
      } catch (err) {
        if (err instanceof UnauthorizedError) {
          setAuthRequired(true);
          setIsAuthenticated(false);
          setSyncStatus('error');
        } else {
          setLastError(err instanceof Error ? err.message : 'Failed to save answer to Sheet');
          setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
        }
        throw err;
      }
    },
    [questions],
  );

  const syncNow = useCallback(
    async (fresh = true) => {
      await loadRemoteBootstrap(fresh);
    },
    [loadRemoteBootstrap],
  );

  const unlock = useCallback(
    async (key: string) => {
      await submitPassphrase(key);
      setIsAuthenticated(true);
      await loadRemoteBootstrap(false);
    },
    [loadRemoteBootstrap],
  );

  const logout = useCallback(async () => {
    await logoutSession();
    setIsAuthenticated(false);
  }, []);

  const refreshAfterImport = useCallback(async () => {
    await loadRemoteBootstrap(true);
  }, [loadRemoteBootstrap]);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        progress: Object.values(progressMap),
        notes: Object.values(notesMap),
        recentSessions,
      },
      null,
      2,
    );
  }, [progressMap, notesMap, recentSessions]);

  const stats = useMemo<DashboardStats>(() => {
    const dueCount = questions
      .filter((q) => q.status === 'ACTIVE')
      .filter((q) => isQuestionDue(progressMap[q.questionId])).length;
    if (!isPreviewMode && serverStats) {
      const todayKey = new Date().toISOString().slice(0, 10);
      const pendingToday = outbox.sessions.filter((s) => s.createdAt.slice(0, 10) === todayKey).length;
      return {
        ...serverStats,
        todayCount: Math.max(serverStats.todayCount + pendingToday, recentSessions.filter((s) => s.createdAt.slice(0, 10) === todayKey).length),
        streak: serverStats.streak === 0 && pendingToday > 0 ? 1 : serverStats.streak,
        dueCount,
      };
    }
    return computeStats(recentSessions, progressMap, questions);
  }, [isPreviewMode, serverStats, outbox.sessions, recentSessions, progressMap, questions]);

  const value: AppContextValue = {
    tracks,
    concepts,
    questions,
    progressMap,
    notesMap,
    recentSessions,
    stats,
    syncStatus,
    pendingCount: countOutboxItems(outbox),
    lastSyncedAt,
    lastError,
    authRequired,
    isAuthenticated,
    authChecked,
    isPreviewMode,
    theme,
    toggleTheme,
    setConceptStatus,
    rateQuestion,
    resetQuestionSchedule,
    toggleBookmark,
    saveNote,
    appendToNote,
    updateQuestionContent,
    logSession,
    syncNow,
    unlock,
    logout,
    refreshAfterImport,
    exportBackupJson,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
