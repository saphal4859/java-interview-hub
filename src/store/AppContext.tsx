import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  UnauthorizedError,
  fetchBootstrap,
  fetchHealth,
  logoutSession,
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
import { DEFAULT_EASE_FACTOR, resetSchedule, reviewCard } from '../shared/sm2';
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
  SyncPayload,
  Track,
} from '../shared/types';

export type SyncStatus = 'idle' | 'loading' | 'syncing' | 'synced' | 'offline' | 'preview' | 'error';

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
  isPreviewMode: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setConceptStatus: (conceptId: string, status: ConceptStatus) => void;
  rateQuestion: (
    questionId: string,
    rating: Rating,
    durationSec?: number,
    notesSnapshot?: string,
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
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('loading');
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [authRequired, setAuthRequired] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(initialCache.syncedAt ?? null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  const flushTimerRef = useRef<number | null>(null);
  const isPreviewRef = useRef<boolean>(false);
  const isFlushingRef = useRef<boolean>(false);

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

  const flushOutbox = useCallback(async (keepalive = false) => {
    if (isPreviewRef.current || isFlushingRef.current) return;
    const snapshot = outboxRef.current;
    if (countOutboxItems(snapshot) === 0) return;

    isFlushingRef.current = true;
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
      setSyncStatus(countOutboxItems(remaining) > 0 ? 'syncing' : 'synced');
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
      isFlushingRef.current = false;
    }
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
      const health = await fetchHealth();
      setAuthRequired(health.authRequired);
      setIsAuthenticated(health.authenticated);

      if (!health.configured) {
        isPreviewRef.current = true;
        setIsPreviewMode(true);
        setSyncStatus('preview');
        return;
      }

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

      const data = await fetchBootstrap(fresh);
      setTracks(data.tracks.length > 0 ? data.tracks : SEED_TRACKS);
      setConcepts(data.concepts.length > 0 ? data.concepts : SEED_CONCEPTS);
      setQuestions(data.questions);

      setProgressMap(() => {
        const merged = arrayToMap(data.progress);
        for (const [k, v] of Object.entries(outboxRef.current.progress)) {
          if (pickNewerRecord(merged[k], v) === 'APPLY') merged[k] = v;
        }
        return merged;
      });
      setNotesMap(() => {
        const merged = arrayToMap(data.notes);
        for (const [k, v] of Object.entries(outboxRef.current.notes)) {
          if (pickNewerRecord(merged[k], v) === 'APPLY') merged[k] = v;
        }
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
      const existing = progressMap[conceptId];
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
      setProgressMap((m) => ({ ...m, [conceptId]: next }));
      scheduleFlush({ progress: [next] });
    },
    [progressMap, scheduleFlush],
  );

  const rateQuestion = useCallback(
    (questionId: string, rating: Rating, durationSec = 0, notesSnapshot = '') => {
      const now = new Date().toISOString();
      const next = reviewCard(progressMap[questionId], questionId, rating, now);
      const session: SessionRow = {
        sessionId: makeUuid(),
        itemKey: questionId,
        mode: notesSnapshot ? 'MOCK' : 'RECALL',
        rating,
        durationSec,
        selectedAnswers: [],
        isCorrect: null,
        notesSnapshot,
        createdAt: now,
      };
      setProgressMap((m) => ({ ...m, [questionId]: next }));
      setRecentSessions((list) => [session, ...list].slice(0, 50));
      scheduleFlush({ progress: [next], sessions: [session] });
    },
    [progressMap, scheduleFlush],
  );

  const resetQuestionSchedule = useCallback(
    (questionId: string) => {
      const existing = progressMap[questionId];
      const next = resetSchedule(questionId, existing?.bookmarked ?? false, new Date().toISOString());
      setProgressMap((m) => ({ ...m, [questionId]: next }));
      scheduleFlush({ progress: [next] });
    },
    [progressMap, scheduleFlush],
  );

  const toggleBookmark = useCallback(
    (itemKey: string, itemType: ItemType) => {
      const now = new Date().toISOString();
      const existing = progressMap[itemKey];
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
      setProgressMap((m) => ({ ...m, [itemKey]: next }));
      scheduleFlush({ progress: [next] });
    },
    [progressMap, scheduleFlush],
  );

  const saveNote = useCallback(
    (itemKey: string, itemType: ItemType, contentMarkdown: string, checklist?: number[]) => {
      const now = new Date().toISOString();
      const existing = notesMap[itemKey];
      const next: NoteRow = {
        itemKey,
        itemType,
        contentMarkdown,
        checklist: checklist ?? existing?.checklist ?? [],
        updatedAt: now,
      };
      setNotesMap((m) => ({ ...m, [itemKey]: next }));
      scheduleFlush({ notes: [next] });
    },
    [notesMap, scheduleFlush],
  );

  const appendToNote = useCallback(
    (itemKey: string, itemType: ItemType, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const existing = notesMap[itemKey]?.contentMarkdown ?? '';
      const combined = existing.trim() ? `${existing.trim()}\n\n---\n${trimmed}` : trimmed;
      saveNote(itemKey, itemType, combined);
    },
    [notesMap, saveNote],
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

  const syncNow = useCallback(
    async (fresh = true) => {
      if (isPreviewRef.current) {
        setSyncStatus('preview');
        return;
      }
      await flushOutbox(false);
      await loadRemoteBootstrap(fresh);
    },
    [flushOutbox, loadRemoteBootstrap],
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

  const stats = useMemo(
    () => computeStats(recentSessions, progressMap, questions),
    [recentSessions, progressMap, questions],
  );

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
    isPreviewMode,
    theme,
    toggleTheme,
    setConceptStatus,
    rateQuestion,
    resetQuestionSchedule,
    toggleBookmark,
    saveNote,
    appendToNote,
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
