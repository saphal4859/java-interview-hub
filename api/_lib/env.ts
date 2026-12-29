export interface EnvConfig {
  spreadsheetId: string;
  clientEmail: string;
  privateKey: string;
  accessKey: string;
  configured: boolean;
}

export function normalizePrivateKey(raw: string | undefined): string {
  if (!raw) return '';
  let trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1);
  }
  return trimmed.replace(/\\n/g, '\n');
}

export function getEnvConfig(): EnvConfig {
  const spreadsheetId = (process.env.GOOGLE_SHEETS_SPREADSHEET_ID ?? '').trim();
  const clientEmail = (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ?? '').trim();
  const privateKey = normalizePrivateKey(process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY);
  const accessKey = (process.env.APP_ACCESS_KEY ?? '').trim();
  return {
    spreadsheetId,
    clientEmail,
    privateKey,
    accessKey,
    configured: Boolean(spreadsheetId && clientEmail && privateKey),
  };
}
