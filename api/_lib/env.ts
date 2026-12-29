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

function parseServiceAccountJson(raw: string | undefined): {
  clientEmail: string;
  privateKey: string;
} {
  if (!raw?.trim()) return { clientEmail: '', privateKey: '' };
  try {
    const parsed = JSON.parse(raw.trim()) as {
      client_email?: string;
      private_key?: string;
    };
    return {
      clientEmail: (parsed.client_email ?? '').trim(),
      privateKey: normalizePrivateKey(parsed.private_key),
    };
  } catch {
    return { clientEmail: '', privateKey: '' };
  }
}

export function getEnvConfig(): EnvConfig {
  const spreadsheetId = (
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID ??
    process.env.GOOGLE_SPREADSHEET_ID ??
    ''
  ).trim();
  const saJson = parseServiceAccountJson(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  const clientEmail = (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ?? '').trim() || saJson.clientEmail;
  const privateKey =
    normalizePrivateKey(process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY) || saJson.privateKey;
  const accessKey = (process.env.APP_ACCESS_KEY ?? '').trim();
  return {
    spreadsheetId,
    clientEmail,
    privateKey,
    accessKey,
    configured: Boolean(spreadsheetId && clientEmail && privateKey),
  };
}
