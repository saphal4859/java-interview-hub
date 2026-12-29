import type {
  BootstrapPayload,
  HealthResponse,
  ImportResult,
  SyncPayload,
  SyncResponse,
} from '../shared/types';

export class UnauthorizedError extends Error {
  constructor(message = 'Passphrase required') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    throw new UnauthorizedError();
  }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: string };
      if (errBody?.error) msg = errBody.error;
    } catch {
      // Keep default status message
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(): Promise<HealthResponse> {
  try {
    const res = await fetch('/api/health', { credentials: 'same-origin' });
    if (!res.ok) {
      return { configured: false, authRequired: false, authenticated: true, version: 'local' };
    }
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { configured: false, authRequired: false, authenticated: true, version: 'local' };
    }
    return (await res.json()) as HealthResponse;
  } catch {
    return { configured: false, authRequired: false, authenticated: true, version: 'local' };
  }
}

export async function submitPassphrase(key: string): Promise<void> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key }),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function logoutSession(): Promise<void> {
  await fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' });
}

export async function fetchBootstrap(fresh = false): Promise<BootstrapPayload> {
  const qs = fresh ? '?fresh=1' : '';
  const res = await fetch(`/api/bootstrap${qs}`, { credentials: 'same-origin' });
  return parseJsonOrThrow<BootstrapPayload>(res);
}

export async function postSync(payload: SyncPayload, keepalive = false): Promise<SyncResponse> {
  const res = await fetch('/api/sync', {
    method: 'POST',
    credentials: 'same-origin',
    keepalive,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<SyncResponse>(res);
}

export async function postImportQuestions(body: {
  questions: unknown[];
  dryRun?: boolean;
  mode?: 'skip' | 'upsert';
}): Promise<ImportResult> {
  const res = await fetch('/api/questions/import', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseJsonOrThrow<ImportResult>(res);
}

export async function postSetupSheet(includeStarterSamples: boolean): Promise<{
  ok: boolean;
  createdTabs: string[];
  seeded: { tracks: number; concepts: number; questions: number };
}> {
  const res = await fetch('/api/setup-sheet', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ includeStarterSamples }),
  });
  return parseJsonOrThrow(res);
}
