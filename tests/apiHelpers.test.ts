import { describe, expect, it } from 'vitest';
import {
  buildClearCookie,
  buildSessionCookie,
  createSessionToken,
  parseCookies,
  verifyAccessKey,
  verifySessionToken,
} from '../api/_lib/auth';
import { normalizePrivateKey } from '../api/_lib/env';

describe('env helpers', () => {
  it('normalizes escaped newlines and wrapping quotes in private key', () => {
    const raw = '"-----BEGIN PRIVATE KEY-----\\nabc\\ndef\\n-----END PRIVATE KEY-----\\n"';
    expect(normalizePrivateKey(raw)).toBe(
      '-----BEGIN PRIVATE KEY-----\nabc\ndef\n-----END PRIVATE KEY-----\n',
    );
    expect(normalizePrivateKey(undefined)).toBe('');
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
