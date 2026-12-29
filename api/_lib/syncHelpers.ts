import { pickNewerRecord } from '../../src/shared/sheetsCodec.js';
import type { SessionRow } from '../../src/shared/types.js';

export function coalesceSyncRows<T extends { itemKey: string; updatedAt: string }>(rows: T[]): T[] {
  const byKey = new Map<string, T>();
  for (const row of rows) {
    const existing = byKey.get(row.itemKey);
    if (pickNewerRecord(existing, row) === 'APPLY') {
      byKey.set(row.itemKey, row);
    }
  }
  return Array.from(byKey.values());
}

export function filterNewSessions(
  incoming: SessionRow[],
  existingIds: Set<string>,
): SessionRow[] {
  const seen = new Set(existingIds);
  const out: SessionRow[] = [];
  for (const s of incoming) {
    if (seen.has(s.sessionId)) continue;
    seen.add(s.sessionId);
    out.push(s);
  }
  return out;
}
