import { pickNewerRecord } from '../shared/sheetsCodec';
import type { BootstrapPayload, NoteRow, ProgressRow, SessionRow, SyncPayload } from '../shared/types';

export const CACHE_KEY = 'interview-hub-cache-v1';
export const OUTBOX_KEY = 'interview-hub-outbox-v1';
export const THEME_KEY = 'interview-hub-theme-v1';

export interface OutboxQueue {
  progress: Record<string, ProgressRow>;
  notes: Record<string, NoteRow>;
  sessions: SessionRow[];
}

export function createEmptyOutbox(): OutboxQueue {
  return { progress: {}, notes: {}, sessions: [] };
}

export function countOutboxItems(outbox: OutboxQueue): number {
  return (
    Object.keys(outbox.progress).length +
    Object.keys(outbox.notes).length +
    outbox.sessions.length
  );
}

export function coalesceOutbox(existing: OutboxQueue, patch: SyncPayload): OutboxQueue {
  const progress = { ...existing.progress };
  for (const row of patch.progress ?? []) {
    if (pickNewerRecord(progress[row.itemKey], row) === 'APPLY') {
      progress[row.itemKey] = row;
    }
  }

  const notes = { ...existing.notes };
  for (const row of patch.notes ?? []) {
    if (pickNewerRecord(notes[row.itemKey], row) === 'APPLY') {
      notes[row.itemKey] = row;
    }
  }

  const existingSessionIds = new Set(existing.sessions.map((s) => s.sessionId));
  const sessions = [...existing.sessions];
  for (const row of patch.sessions ?? []) {
    if (!existingSessionIds.has(row.sessionId)) {
      existingSessionIds.add(row.sessionId);
      sessions.push(row);
    }
  }

  return { progress, notes, sessions };
}

export function subtractOutbox(current: OutboxQueue, flushed: OutboxQueue): OutboxQueue {
  const progress: Record<string, ProgressRow> = {};
  for (const [k, v] of Object.entries(current.progress)) {
    const f = flushed.progress[k];
    if (!f || v.updatedAt !== f.updatedAt) progress[k] = v;
  }

  const notes: Record<string, NoteRow> = {};
  for (const [k, v] of Object.entries(current.notes)) {
    const f = flushed.notes[k];
    if (!f || v.updatedAt !== f.updatedAt) notes[k] = v;
  }

  const flushedSessionIds = new Set(flushed.sessions.map((s) => s.sessionId));
  const sessions = current.sessions.filter((s) => !flushedSessionIds.has(s.sessionId));

  return { progress, notes, sessions };
}

function defaultStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadCache(storage: Storage | null = defaultStorage()): BootstrapPayload | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BootstrapPayload;
    if (!parsed || !Array.isArray(parsed.tracks) || !Array.isArray(parsed.concepts)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCache(
  payload: BootstrapPayload,
  storage: Storage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadOutbox(storage: Storage | null = defaultStorage()): OutboxQueue {
  if (!storage) return createEmptyOutbox();
  try {
    const raw = storage.getItem(OUTBOX_KEY);
    if (!raw) return createEmptyOutbox();
    const parsed = JSON.parse(raw) as Partial<OutboxQueue>;
    return {
      progress: parsed && typeof parsed.progress === 'object' && parsed.progress ? parsed.progress : {},
      notes: parsed && typeof parsed.notes === 'object' && parsed.notes ? parsed.notes : {},
      sessions: parsed && Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return createEmptyOutbox();
  }
}

export function saveOutbox(
  outbox: OutboxQueue,
  storage: Storage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(OUTBOX_KEY, JSON.stringify(outbox));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadTheme(storage: Storage | null = defaultStorage()): 'light' | 'dark' {
  if (!storage) return 'dark';
  try {
    const saved = storage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(
  theme: 'light' | 'dark',
  storage: Storage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore quota errors cleanly
  }
}
