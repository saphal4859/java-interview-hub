import { describe, expect, it } from 'vitest';
import {
  buildClearCookie,
  buildSessionCookie,
  createSessionToken,
  parseCookies,
  verifyAccessKey,
  verifySessionToken,
} from '../api/_lib/auth';
import { getEnvConfig, normalizePrivateKey } from '../api/_lib/env';

describe('env helpers', () => {
  it('normalizes escaped newlines and wrapping quotes in private key', () => {
    const raw = '"-----BEGIN PRIVATE KEY-----\\nabc\\ndef\\n-----END PRIVATE KEY-----\\n"';
    expect(normalizePrivateKey(raw)).toBe(
      '-----BEGIN PRIVATE KEY-----\nabc\ndef\n-----END PRIVATE KEY-----\n',
    );
    expect(normalizePrivateKey(undefined)).toBe('');
  });

  it('supports GOOGLE_SERVICE_ACCOUNT_JSON and GOOGLE_SPREADSHEET_ID fallbacks', () => {
    const prev = { ...process.env };
    try {
      delete process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
      delete process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
      delete process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
      process.env.GOOGLE_SPREADSHEET_ID = 'sheet-123';
      process.env.GOOGLE_SERVICE_ACCOUNT_JSON = JSON.stringify({
        client_email: 'sa@example.iam.gserviceaccount.com',
        private_key: '-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----\\n',
      });
      const cfg = getEnvConfig();
      expect(cfg.configured).toBe(true);
      expect(cfg.spreadsheetId).toBe('sheet-123');
      expect(cfg.clientEmail).toBe('sa@example.iam.gserviceaccount.com');
      expect(cfg.privateKey).toContain('\nabc\n');
    } finally {
      process.env = prev;
    }
  });
});

describe('auth helpers', () => {
  it('verifies access keys safely across matching, wrong, and length-mismatch inputs', () => {
    expect(verifyAccessKey('my-secret-key', 'my-secret-key')).toBe(true);
    expect(verifyAccessKey('my-secret-kez', 'my-secret-key')).toBe(false);
    expect(verifyAccessKey('short', 'my-secret-key')).toBe(false);
  });

  it('signs and verifies session tokens with expiry and tamper checks', () => {
    const secret = 'test-passphrase-123';
    const now = Date.parse('2026-12-29T10:00:00.000Z');
    const token = createSessionToken(secret, now + 60_000);

    expect(verifySessionToken(token, secret, now)).toBe(true);
    expect(verifySessionToken(token, secret, now + 120_000)).toBe(false);
    expect(verifySessionToken(`${token}x`, secret, now)).toBe(false);
    expect(verifySessionToken(token, 'other-secret', now)).toBe(false);
    expect(verifySessionToken(undefined, secret, now)).toBe(false);
  });

  it('builds HttpOnly SameSite=Lax cookies and respects Secure flag', () => {
    const prod = buildSessionCookie('tok123', true);
    expect(prod).toContain('HttpOnly');
    expect(prod).toContain('SameSite=Lax');
    expect(prod).toContain('Path=/');
    expect(prod).toContain('Secure');

    const dev = buildSessionCookie('tok123', false);
    expect(dev).toContain('HttpOnly');
    expect(dev).not.toContain('Secure');

    const cleared = buildClearCookie(true);
    expect(cleared).toContain('Max-Age=0');
  });

  it('parses Cookie header pairs cleanly', () => {
    expect(parseCookies('foo=bar; jih_session=abc.def; x=1')).toEqual({
      foo: 'bar',
      jih_session: 'abc.def',
      x: '1',
    });
    expect(parseCookies(undefined)).toEqual({});
  });
});
