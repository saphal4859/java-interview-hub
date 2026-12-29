import { JWT } from 'google-auth-library';
import type { EnvConfig } from './env.js';

const SHEETS_SCOPE = ['https://www.googleapis.com/auth/spreadsheets'];

export interface SheetMeta {
  sheetId: number;
  title: string;
}

export interface ValueRangeUpdate {
  range: string;
  values: string[][];
}

export class SheetsClient {
  private jwt: JWT;
  private spreadsheetId: string;

  constructor(config: EnvConfig) {
    this.spreadsheetId = config.spreadsheetId;
    this.jwt = new JWT({
      email: config.clientEmail,
      key: config.privateKey,
      scopes: SHEETS_SCOPE,
    });
  }

  private async getToken(): Promise<string> {
    const auth = await this.jwt.authorize();
    if (!auth.access_token) {
      throw new Error('Failed to obtain Google Sheets access token');
    }
    return auth.access_token;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await this.getToken();
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(this.spreadsheetId)}${path}`;
    const res = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Sheets API ${res.status}: ${body.slice(0, 300)}`);
    }
    return (await res.json()) as T;
  }

  async getSpreadsheetSheets(): Promise<SheetMeta[]> {
    const data = await this.request<{
      sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
    }>('?fields=sheets.properties(sheetId,title)');
    return (data.sheets ?? [])
      .map((s) => s.properties)
      .filter((p): p is { sheetId: number; title: string } => p?.sheetId !== undefined && Boolean(p.title));
  }

  async batchCreateSheets(titles: string[]): Promise<SheetMeta[]> {
    if (titles.length === 0) return [];
    const data = await this.request<{
      replies?: Array<{ addSheet?: { properties?: { sheetId?: number; title?: string } } }>;
    }>(':batchUpdate', {
      method: 'POST',
      body: JSON.stringify({
        requests: titles.map((title) => ({
          addSheet: {
            properties: {
              title,
              gridProperties: { frozenRowCount: 1 },
            },
          },
        })),
      }),
    });
    return (data.replies ?? [])
      .map((r) => r.addSheet?.properties)
      .filter((p): p is { sheetId: number; title: string } => p?.sheetId !== undefined && Boolean(p.title));
  }

  async freezeHeaderRows(sheetIds: number[]): Promise<void> {
    if (sheetIds.length === 0) return;
    await this.request(':batchUpdate', {
      method: 'POST',
      body: JSON.stringify({
        requests: sheetIds.map((sheetId) => ({
          updateSheetProperties: {
            properties: { sheetId, gridProperties: { frozenRowCount: 1 } },
            fields: 'gridProperties.frozenRowCount',
          },
        })),
      }),
    });
  }

  async batchGetValues(ranges: string[]): Promise<string[][][]> {
    const qs = ranges.map((r) => `ranges=${encodeURIComponent(r)}`).join('&');
    const data = await this.request<{
      valueRanges?: Array<{ values?: string[][] }>;
    }>(`/values:batchGet?${qs}&valueRenderOption=UNFORMATTED_VALUE`);
    return (data.valueRanges ?? []).map((vr) => vr.values ?? []);
  }

  async batchUpdateValues(updates: ValueRangeUpdate[]): Promise<void> {
    if (updates.length === 0) return;
    await this.request('/values:batchUpdate', {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'RAW',
        data: updates,
      }),
    });
  }

  async appendValues(range: string, rows: string[][]): Promise<void> {
    if (rows.length === 0) return;
    await this.request(
      `/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        body: JSON.stringify({ values: rows }),
      },
    );
  }
}
