import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { SEED_CONCEPTS, SEED_TRACKS } from '../src/shared/curriculum.js';
import { SEED_QUESTIONS } from '../src/shared/seedQuestions.js';
import {
  SHEET_HEADERS,
  SHEET_TABS,
  serializeConceptRow,
  serializeQuestionRow,
  serializeTrackRow,
} from '../src/shared/sheetsCodec.js';
import { isRequestAuthorized } from './_lib/auth.js';
import { getEnvConfig } from './_lib/env.js';
import { SheetsClient } from './_lib/sheetsClient.js';

const SetupBodySchema = z
  .object({
    includeStarterSamples: z.boolean().optional().default(false),
  })
  .optional();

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

  try {
    const client = new SheetsClient(config);
    const existingSheets = await client.getSpreadsheetSheets();
    const existingTitles = new Set(existingSheets.map((s) => s.title));
    const missingTitles = SHEET_TABS.filter((t) => !existingTitles.has(t));

    if (missingTitles.length > 0) {
      await client.batchCreateSheets(missingTitles);
    }

    // Write headers only on tabs that are empty in row 1, and ensure row 1 is frozen
    const headerRanges = SHEET_TABS.map((t) => `${t}!A1:V1`);
    const currentHeaders = await client.batchGetValues(headerRanges);
    const tabsNeedingHeaders = SHEET_TABS.map((tab, idx) => ({ tab, row: currentHeaders[idx] ?? [] }))
      .filter(({ row }) => row.length === 0 || (row[0] ?? []).length === 0);
    const headerUpdates = tabsNeedingHeaders.map(({ tab }) => ({
      range: `${tab}!A1`,
      values: [[...SHEET_HEADERS[tab]]],
    }));

    if (headerUpdates.length > 0) {
      await client.batchUpdateValues(headerUpdates);
      const sheetIdByTitle = new Map(existingSheets.map((s) => [s.title, s.sheetId]));
      const preExistingIds = tabsNeedingHeaders
        .map(({ tab }) => sheetIdByTitle.get(tab))
        .filter((id): id is number => typeof id === 'number');
      if (preExistingIds.length > 0) {
        await client.freezeHeaderRows(preExistingIds);
      }
    }

    // Seed Tracks / Concepts / optional starter Questions only when empty
    const [tracksCheck, conceptsCheck, questionsCheck] = await client.batchGetValues([
      'Tracks!A2:A2',
      'Concepts!A2:A2',
      'Questions!A2:A2',
    ]);

    const seeded = { tracks: 0, concepts: 0, questions: 0 };
    if ((tracksCheck ?? []).length === 0) {
      await client.appendValues('Tracks!A:I', SEED_TRACKS.map(serializeTrackRow));
      seeded.tracks = SEED_TRACKS.length;
    }
    if ((conceptsCheck ?? []).length === 0) {
      await client.appendValues('Concepts!A:H', SEED_CONCEPTS.map(serializeConceptRow));
      seeded.concepts = SEED_CONCEPTS.length;
    }

    const parsedBody = SetupBodySchema.safeParse(req.body);
    const includeStarterSamples = parsedBody.success ? Boolean(parsedBody.data?.includeStarterSamples) : false;
    if (includeStarterSamples && (questionsCheck ?? []).length === 0) {
      await client.appendValues('Questions!A:V', SEED_QUESTIONS.map(serializeQuestionRow));
      seeded.questions = SEED_QUESTIONS.length;
    }

    return res.status(200).json({
      ok: true,
      createdTabs: missingTitles,
      seeded,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return res.status(500).json({ error: message });
  }
}
