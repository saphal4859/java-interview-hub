import type { VercelRequest, VercelResponse } from '@vercel/node';
import { AuthPayloadSchema } from '../src/shared/schemas.js';
import {
  buildClearCookie,
  buildSessionCookie,
  createSessionToken,
  verifyAccessKey,
} from './_lib/auth.js';
import { getEnvConfig } from './_lib/env.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', buildClearCookie(isProd));
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { accessKey } = getEnvConfig();
  if (!accessKey) {
    return res.status(200).json({ ok: true, authRequired: false });
  }

  const parsed = AuthPayloadSchema.safeParse(req.body);
  if (!parsed.success || !verifyAccessKey(parsed.data.key, accessKey)) {
    return res.status(401).json({ error: 'Invalid passphrase' });
  }

  const token = createSessionToken(accessKey);
  res.setHeader('Set-Cookie', buildSessionCookie(token, isProd));
  return res.status(200).json({ ok: true });
}
