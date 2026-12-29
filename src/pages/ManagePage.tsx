import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  LogOut,
  RefreshCw,
  Table2,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { useState } from 'react';
import { postImportQuestions, postSetupSheet } from '../lib/api';
import { QuestionInputSchema } from '../shared/schemas';
import type { ImportResult } from '../shared/types';
import { useApp } from '../store/AppContext';

const SAMPLE_IMPORT_JSON = JSON.stringify(
  [
    {
      questionId: 'CJ-COL-002',
      conceptId: 'core-java.collections.concurrenthashmap',
      trackId: 'core-java',
      groupName: 'Collections',
      difficulty: 'MEDIUM',
      questionType: 'OPEN_ENDED',
      question: 'How does ConcurrentHashMap achieve thread safety in Java 8+?',
      hint: 'Compare Java 7 Segment locking against Java 8+ CAS + per-bucket synchronized locking.',
      mentalModel: 'Lock only the specific drawer you are updating, and skip locks entirely on reads.',
      answerMarkdown:
        '- Java 8 dropped Segment arrays in favor of **CAS** for empty buckets and `synchronized` on the head node of a bucket on collision.\n- Reads (`get()`) are lock-free thanks to `volatile` node values and next pointers.',
      codeSnippet: 'map.computeIfAbsent(key, k -> loadExpensiveValue(k));',
      codeLang: 'java',
      followUps: [
        {
          q: 'Why does ConcurrentHashMap disallow null keys and values?',
          a: 'In concurrent code, `get(key) == null` would be ambiguous between missing key and mapped-to-null value.',
        },
      ],
      rubric: ['Explains CAS + per-bucket lock', 'Notes lock-free volatile reads', 'Mentions no null keys/values'],
      tags: ['Concurrency', 'Collections'],
      sourceBatch: 'CORE-JAVA-BATCH-1',
    },
  ],
  null,
  2,
);

export function ManagePage() {
  const {
    syncStatus,
    pendingCount,
    lastSyncedAt,
    lastError,
    isPreviewMode,
    authRequired,
    tracks,
    concepts,
    questions,
    syncNow,
    refreshAfterImport,
    exportBackupJson,
    logout,
  } = useApp();

  const [includeSamples, setIncludeSamples] = useState(false);
  const [setupBusy, setSetupBusy] = useState(false);
  const [setupMsg, setSetupMsg] = useState<string | null>(null);
  const [setupErr, setSetupErr] = useState<string | null>(null);

  const [rawJson, setRawJson] = useState('');
  const [importMode, setImportMode] = useState<'skip' | 'upsert'>('skip');
  const [importBusy, setImportBusy] = useState(false);
  const [importRes, setImportRes] = useState<ImportResult | null>(null);
  const [importErr, setImportErr] = useState<string | null>(null);

  const handleSetupSheet = async () => {
    setSetupBusy(true);
    setSetupMsg(null);
    setSetupErr(null);
    try {
      const res = await postSetupSheet(includeSamples);
      setSetupMsg(
        `Sheet ready! Created tabs: ${res.createdTabs.length ? res.createdTabs.join(', ') : 'none (all existed)'}. Seeded ${res.seeded.tracks} tracks, ${res.seeded.concepts} concepts, ${res.seeded.questions} starter questions.`,
      );
      await refreshAfterImport();
    } catch (err) {
      setSetupErr(err instanceof Error ? err.message : 'Sheet setup failed');
    } finally {
      setSetupBusy(false);
    }
  };

  const runImport = async (dryRun: boolean) => {
    setImportErr(null);
    setImportRes(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      setImportErr('Invalid JSON syntax. Paste a JSON array of question objects.');
      return;
    }
    const arr = Array.isArray(parsed) ? parsed : [parsed];

    if (isPreviewMode) {
      // Local schema validation preview when Sheets isn't configured yet
      const errors: ImportResult['errors'] = [];
      let valid = 0;
      const trackIds = new Set(tracks.map((t) => t.trackId));
      const conceptTrackMap = new Map(concepts.map((c) => [c.conceptId, c.trackId]));
      const seenBatch = new Set<string>();
      arr.forEach((item, index) => {
        const res = QuestionInputSchema.safeParse(item);
        if (!res.success) {
          errors.push({
            index,
            message: res.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
          });
          return;
        }
        if (!trackIds.has(res.data.trackId)) {
          errors.push({ index, questionId: res.data.questionId, message: `Unknown trackId "${res.data.trackId}"` });
          return;
        }
        if (res.data.conceptId) {
          const expectedTrack = conceptTrackMap.get(res.data.conceptId);
          if (!expectedTrack) {
            errors.push({ index, questionId: res.data.questionId, message: `Unknown conceptId "${res.data.conceptId}"` });
            return;
          }
          if (expectedTrack !== res.data.trackId) {
            errors.push({
              index,
              questionId: res.data.questionId,
              message: `conceptId "${res.data.conceptId}" belongs to track "${expectedTrack}", not "${res.data.trackId}"`,
            });
            return;
          }
        }
        if (seenBatch.has(res.data.questionId)) {
          errors.push({ index, questionId: res.data.questionId, message: 'Duplicate questionId in batch' });
          return;
        }
        seenBatch.add(res.data.questionId);
        valid += 1;
      });
      setImportRes({ valid, errors, inserted: dryRun ? valid : 0, updated: 0, skipped: 0 });
      if (!dryRun) {
        setImportErr('Running in Local Preview Mode — connect Google Sheets env vars on Vercel to append live rows.');
      }
      return;
    }

    setImportBusy(true);
    try {
      const res = await postImportQuestions({ questions: arr, dryRun, mode: importMode });
      setImportRes(res);
      if (!dryRun && (res.inserted > 0 || res.updated > 0)) {
        await refreshAfterImport();
      }
    } catch (err) {
      setImportErr(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setImportBusy(false);
    }
  };

  const downloadBackup = () => {
    const blob = new Blob([exportBackupJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backend-prep-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Manage &amp; Sync</h1>
        <p className="text-xs text-[var(--muted)]">
          Control Google Sheets synchronization, initialize fresh tabs, import question batches, or export backups.
        </p>
      </header>

      {/* Sync Status Card */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isPreviewMode
                  ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                  : syncStatus === 'synced'
                    ? 'bg-[var(--success-soft)] text-[var(--success)]'
                    : 'bg-[var(--primary-soft)] text-[var(--primary)]'
              }`}
            >
              {isPreviewMode ? <CloudOff size={18} /> : <Cloud size={18} />}
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-semibold">
                {isPreviewMode ? 'Local Preview Mode' : 'Google Sheets Connected'}
              </div>
              <div className="text-xs text-[var(--muted)]">
                {isPreviewMode
                  ? 'Set GOOGLE_SHEETS_* env vars in Vercel (or local vercel dev) to enable live two-way sync. All edits persist in localStorage for now.'
                  : `Last synced: ${lastSyncedAt ? new Date(lastSyncedAt).toLocaleString() : 'never'}`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void syncNow(true)}
              className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium hover:border-[var(--primary)]"
            >
              <RefreshCw size={13} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
              Sync Now
            </button>
            <button
              type="button"
              onClick={downloadBackup}
              className="focus-ring inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium hover:border-[var(--primary)]"
            >
              <Download size={13} />
              Export Backup
            </button>
            {authRequired && !isPreviewMode && (
              <button
                type="button"
                onClick={() => void logout()}
                className="focus-ring inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--muted)] hover:text-[var(--danger)]"
              >
                <LogOut size={13} />
                Lock
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-[var(--border-subtle)]">
          <div>
            <div className="text-[var(--muted)]">Tracks</div>
            <div className="font-mono font-semibold text-sm">{tracks.length}</div>
          </div>
          <div>
            <div className="text-[var(--muted)]">Concepts</div>
            <div className="font-mono font-semibold text-sm">{concepts.length}</div>
          </div>
          <div>
            <div className="text-[var(--muted)]">Questions</div>
            <div className="font-mono font-semibold text-sm">{questions.length}</div>
          </div>
          <div>
            <div className="text-[var(--muted)]">Pending Outbox</div>
            <div className={`font-mono font-semibold text-sm ${pendingCount > 0 ? 'text-[var(--warning)]' : ''}`}>
              {pendingCount}
            </div>
          </div>
        </div>

        {lastError && (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]">
            <AlertCircle size={14} className="shrink-0" />
            <span>{lastError}</span>
          </div>
        )}
      </section>

      {/* One-Time Sheet Setup */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Table2 size={16} className="text-[var(--primary)]" />
          <h2 className="text-sm font-semibold">One-Time Sheet Setup</h2>
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          Idempotently creates the 6 fresh tabs (<code className="font-mono">Tracks</code>,{' '}
          <code className="font-mono">Concepts</code>, <code className="font-mono">Questions</code>,{' '}
          <code className="font-mono">Progress</code>, <code className="font-mono">Notes</code>,{' '}
          <code className="font-mono">Sessions</code>) with frozen headers and seeds the{' '}
          {tracks.length} tracks &amp; {concepts.length} concepts when empty. Existing tabs and rows are never deleted.
        </p>
        <label className="flex items-center gap-2 text-xs text-[var(--text)] cursor-pointer">
          <input
            type="checkbox"
            checked={includeSamples}
            onChange={(e) => setIncludeSamples(e.target.checked)}
            className="accent-[var(--primary)]"
          />
          <span>Also seed 8 starter sample questions (tagged STARTER-SAMPLE) if Questions is empty</span>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isPreviewMode || setupBusy}
            onClick={() => void handleSetupSheet()}
            className="focus-ring px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold disabled:opacity-40"
          >
            {setupBusy ? 'Initializing Sheet…' : 'Initialize Google Sheet'}
          </button>
          {isPreviewMode && (
            <span className="text-xs text-[var(--muted)]">Available once Google Sheets env vars are configured.</span>
          )}
        </div>
        {setupMsg && <div className="text-xs text-[var(--success)] font-medium">{setupMsg}</div>}
        {setupErr && <div className="text-xs text-[var(--danger)]">{setupErr}</div>}
      </section>

      {/* Bulk JSON Question Import */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Upload size={16} className="text-[var(--primary)]" />
            <h2 className="text-sm font-semibold">Bulk Question Import (JSON)</h2>
          </div>
          <button
            type="button"
            onClick={() => setRawJson(SAMPLE_IMPORT_JSON)}
            className="focus-ring text-xs font-medium text-[var(--primary)] hover:underline"
          >
            Load sample JSON template
          </button>
        </div>
        <p className="text-xs text-[var(--muted)]">
          Paste a JSON array of questions as we curate them section by section. Run Validate (Dry Run)
          first to catch any schema, duplicate ID, or unknown <code className="font-mono">conceptId</code> issues.
        </p>

        <textarea
          rows={9}
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
          placeholder='[ { "questionId": "CJ-COL-002", "trackId": "core-java", ... } ]'
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs font-mono text-[var(--text)] placeholder:text-[var(--placeholder)] focus-ring resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--muted)]">On duplicate ID:</span>
            <select
              value={importMode}
              onChange={(e) => setImportMode(e.target.value as 'skip' | 'upsert')}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--text)] focus-ring"
            >
              <option value="skip">Skip existing</option>
              <option value="upsert">Overwrite existing</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!rawJson.trim() || importBusy}
              onClick={() => void runImport(true)}
              className="focus-ring px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium disabled:opacity-40 hover:border-[var(--primary)]"
            >
              Validate (Dry Run)
            </button>
            <button
              type="button"
              disabled={!rawJson.trim() || importBusy}
              onClick={() => void runImport(false)}
              className="focus-ring px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold disabled:opacity-40"
            >
              {importBusy ? 'Importing…' : 'Import to Sheet'}
            </button>
          </div>
        </div>

        {importErr && <div className="text-xs text-[var(--danger)]">{importErr}</div>}

        {importRes && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1 text-[var(--success)] font-medium">
                <CheckCircle2 size={13} />
                Valid: {importRes.valid}
              </span>
              <span>Inserted: {importRes.inserted}</span>
              <span>Updated: {importRes.updated}</span>
              <span>Skipped: {importRes.skipped}</span>
              <span className={importRes.errors.length > 0 ? 'text-[var(--danger)] font-medium' : ''}>
                Errors: {importRes.errors.length}
              </span>
            </div>
            {importRes.errors.length > 0 && (
              <ul className="space-y-1 text-[var(--danger)] list-disc list-inside pt-1 border-t border-[var(--border-subtle)]">
                {importRes.errors.map((e, i) => (
                  <li key={i}>
                    Row {e.index + 1}
                    {e.questionId ? ` (${e.questionId})` : ''}: {e.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
