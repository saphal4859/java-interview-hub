import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ImportPayloadSchema, QuestionInputSchema } from '../../src/shared/schemas.js';
import { parseQuestionRow, serializeQuestionRow } from '../../src/shared/sheetsCodec.js';
import type { ImportErrorItem, Question } from '../../src/shared/types.js';
import { isRequestAuthorized } from '../_lib/auth.js';
import { getEnvConfig } from '../_lib/env.js';
import { SheetsClient, type ValueRangeUpdate } from '../_lib/sheetsClient.js';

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

  const body = ImportPayloadSchema.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: 'Invalid import payload', details: body.error.issues });
  }

  try {
    const client = new SheetsClient(config);
    const [tracksRaw, conceptsRaw, questionsRaw] = await client.batchGetValues([
      'Tracks!A2:A',
      'Concepts!A2:B',
      'Questions!A2:V',
    ]);

    const validTrackIds = new Set(tracksRaw.map((r) => String(r[0] ?? '').trim()).filter(Boolean));
    const conceptTrackMap = new Map<string, string>();
    for (const r of conceptsRaw) {
      const cId = String(r[0] ?? '').trim();
      const tId = String(r[1] ?? '').trim();
      if (cId) conceptTrackMap.set(cId, tId);
    }
    const existingById = new Map<string, { rowNum: number; record: Question }>();
    questionsRaw.forEach((raw, idx) => {
      const q = parseQuestionRow(raw);
      if (q) existingById.set(q.questionId, { rowNum: idx + 2, record: q });
    });

    const errors: ImportErrorItem[] = [];
    const seenInBatch = new Set<string>();
    const toInsert: string[][] = [];
    const toUpdate: ValueRangeUpdate[] = [];
    let valid = 0;
    let skipped = 0;
    const now = new Date().toISOString();

    body.data.questions.forEach((rawItem, index) => {
      const parsed = QuestionInputSchema.safeParse(rawItem);
      if (!parsed.success) {
        const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
        errors.push({ index, message: msg });
        return;
      }

      const item = parsed.data;
      if (!validTrackIds.has(item.trackId)) {
        errors.push({ index, questionId: item.questionId, message: `Unknown trackId "${item.trackId}"` });
        return;
      }
      if (item.conceptId) {
        const expectedTrack = conceptTrackMap.get(item.conceptId);
        if (!expectedTrack) {
          errors.push({ index, questionId: item.questionId, message: `Unknown conceptId "${item.conceptId}"` });
          return;
        }
        if (expectedTrack !== item.trackId) {
          errors.push({
            index,
            questionId: item.questionId,
            message: `conceptId "${item.conceptId}" belongs to track "${expectedTrack}", not "${item.trackId}"`,
          });
          return;
        }
      }
      if (seenInBatch.has(item.questionId)) {
        errors.push({ index, questionId: item.questionId, message: `Duplicate questionId in batch` });
        return;
      }
      seenInBatch.add(item.questionId);
      valid += 1;

      const existing = existingById.get(item.questionId);
      if (existing) {
        if (body.data.mode === 'skip') {
          skipped += 1;
          return;
        }
        const merged: Question = {
          ...item,
          createdAt: existing.record.createdAt || now,
          updatedAt: now,
        };
        toUpdate.push({
          range: `Questions!A${existing.rowNum}:V${existing.rowNum}`,
          values: [serializeQuestionRow(merged)],
        });
      } else {
        const created: Question = { ...item, createdAt: now, updatedAt: now };
        toInsert.push(serializeQuestionRow(created));
      }
    });

    if (!body.data.dryRun) {
      if (toUpdate.length > 0) await client.batchUpdateValues(toUpdate);
      if (toInsert.length > 0) await client.appendValues('Questions!A:V', toInsert);
    }

    return res.status(200).json({
      valid,
      errors,
      inserted: toInsert.length,
      updated: toUpdate.length,
      skipped,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return res.status(500).json({ error: message });
  }
}
