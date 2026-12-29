import type { VercelRequest, VercelResponse } from '@vercel/node';
import { SyncPayloadSchema } from '../src/shared/schemas';
import {
  parseNoteRow,
  parseProgressRow,
  pickNewerRecord,
  serializeNoteRow,
  serializeProgressRow,
  serializeSessionRow,
} from '../src/shared/sheetsCodec';
import type { NoteRow, ProgressRow } from '../src/shared/types';
import { isRequestAuthorized } from './_lib/auth';
import { getEnvConfig } from './_lib/env';
import { SheetsClient, type ValueRangeUpdate } from './_lib/sheetsClient';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const config = getEnvConfig();
  if (!config.configured) {
    return res.status(503).json({ configured: false, error: 'Google Sheets env vars not configured' });
  }
  if (!isRequestAuthorized(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const parsed = SyncPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid sync payload', details: parsed.error.issues });
  }

  try {
    const client = new SheetsClient(config);
    const { progress = [], notes = [], sessions = [] } = parsed.data;
    const skippedStale = { progress: [] as string[], notes: [] as string[] };
    const applied = { progress: 0, notes: 0, sessions: 0 };

    if (progress.length > 0 || notes.length > 0) {
      const [existingProgressRaw, existingNotesRaw] = await client.batchGetValues([
        'Progress!A2:K',
        'Notes!A2:E',
      ]);

      const updates: ValueRangeUpdate[] = [];

      // Progress upsert
      const progressIndex = new Map<string, { rowNum: number; record: ProgressRow }>();
      existingProgressRaw.forEach((raw, idx) => {
        const rec = parseProgressRow(raw);
        if (rec) progressIndex.set(rec.itemKey, { rowNum: idx + 2, record: rec });
      });

      const progressToAppend: string[][] = [];
      for (const incoming of progress) {
        const existing = progressIndex.get(incoming.itemKey);
        if (existing) {
          if (pickNewerRecord(existing.record, incoming) === 'SKIP_STALE') {
            skippedStale.progress.push(incoming.itemKey);
            continue;
          }
          updates.push({
            range: `Progress!A${existing.rowNum}:K${existing.rowNum}`,
            values: [serializeProgressRow(incoming)],
          });
          applied.progress += 1;
        } else {
          progressToAppend.push(serializeProgressRow(incoming));
          applied.progress += 1;
        }
      }

      // Notes upsert
      const notesIndex = new Map<string, { rowNum: number; record: NoteRow }>();
      existingNotesRaw.forEach((raw, idx) => {
        const rec = parseNoteRow(raw);
        if (rec) notesIndex.set(rec.itemKey, { rowNum: idx + 2, record: rec });
      });

      const notesToAppend: string[][] = [];
      for (const incoming of notes) {
        const existing = notesIndex.get(incoming.itemKey);
        if (existing) {
          if (pickNewerRecord(existing.record, incoming) === 'SKIP_STALE') {
            skippedStale.notes.push(incoming.itemKey);
            continue;
          }
          updates.push({
            range: `Notes!A${existing.rowNum}:E${existing.rowNum}`,
            values: [serializeNoteRow(incoming)],
          });
          applied.notes += 1;
        } else {
          notesToAppend.push(serializeNoteRow(incoming));
          applied.notes += 1;
        }
      }

      if (updates.length > 0) await client.batchUpdateValues(updates);
      if (progressToAppend.length > 0) await client.appendValues('Progress!A:K', progressToAppend);
      if (notesToAppend.length > 0) await client.appendValues('Notes!A:E', notesToAppend);
    }

    if (sessions.length > 0) {
      await client.appendValues('Sessions!A:I', sessions.map(serializeSessionRow));
      applied.sessions = sessions.length;
    }

    return res.status(200).json({
      applied,
      skippedStale,
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return res.status(500).json({ error: message });
  }
}
