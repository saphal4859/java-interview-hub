import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  computeStats,
  parseConceptRow,
  parseNoteRow,
  parseProgressRow,
  parseQuestionRow,
  parseSessionRow,
  parseTrackRow,
} from '../src/shared/sheetsCodec.js';
import type { BootstrapPayload, NoteRow, ProgressRow, Question, SessionRow, Track, Concept } from '../src/shared/types.js';
import { isRequestAuthorized } from './_lib/auth.js';
import { getEnvConfig } from './_lib/env.js';
import { SheetsClient } from './_lib/sheetsClient.js';

let cachedStatic: {
  at: number;
  tracks: Track[];
  concepts: Concept[];
  questions: Question[];
} | null = null;

const STATIC_CACHE_MS = 60_000;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const config = getEnvConfig();
  if (!config.configured) {
    return res.status(503).json({ configured: false, error: 'Google Sheets env vars not configured' });
  }
  if (!isRequestAuthorized(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const client = new SheetsClient(config);
    const fresh = req.query.fresh === '1';
    const useCache = !fresh && cachedStatic && Date.now() - cachedStatic.at < STATIC_CACHE_MS;

    let tracks: Track[];
    let concepts: Concept[];
    let questions: Question[];
    let progressRaw: string[][];
    let notesRaw: string[][];
    let sessionsRaw: string[][];

    if (useCache && cachedStatic) {
      [progressRaw, notesRaw, sessionsRaw] = await client.batchGetValues([
        'Progress!A2:K',
        'Notes!A2:E',
        'Sessions!A2:I',
      ]);
      tracks = cachedStatic.tracks;
      concepts = cachedStatic.concepts;
      questions = cachedStatic.questions;
    } else {
      const [tracksRaw, conceptsRaw, questionsRaw, pRaw, nRaw, sRaw] = await client.batchGetValues([
        'Tracks!A2:I',
        'Concepts!A2:H',
        'Questions!A2:V',
        'Progress!A2:K',
        'Notes!A2:E',
        'Sessions!A2:I',
      ]);
      tracks = tracksRaw
        .map(parseTrackRow)
        .filter((r): r is Track => r !== null && r.status !== 'ARCHIVED')
        .sort((a, b) => a.sortOrder - b.sortOrder);
      concepts = conceptsRaw
        .map(parseConceptRow)
        .filter((r): r is Concept => r !== null && r.status !== 'ARCHIVED');
      questions = questionsRaw
        .map(parseQuestionRow)
        .filter((r): r is Question => r !== null && r.status !== 'ARCHIVED');
      cachedStatic = { at: Date.now(), tracks, concepts, questions };
      progressRaw = pRaw;
      notesRaw = nRaw;
      sessionsRaw = sRaw;
    }

    const progress = progressRaw.map(parseProgressRow).filter((r): r is ProgressRow => r !== null);
    const notes = notesRaw.map(parseNoteRow).filter((r): r is NoteRow => r !== null);
    const allSessions = sessionsRaw.map(parseSessionRow).filter((r): r is SessionRow => r !== null);

    const progressMap: Record<string, ProgressRow> = {};
    for (const p of progress) progressMap[p.itemKey] = p;

    const recentSessions = [...allSessions]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 20);

    const stats = computeStats(allSessions, progressMap, questions);
    const payload: BootstrapPayload = {
      tracks,
      concepts,
      questions,
      progress,
      notes,
      recentSessions,
      stats,
      syncedAt: new Date().toISOString(),
    };
    return res.status(200).json(payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return res.status(500).json({ error: message });
  }
}
