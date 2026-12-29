import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isRequestAuthorized } from './_lib/auth.js';
import { getEnvConfig } from './_lib/env.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const config = getEnvConfig();
  return res.status(200).json({
    configured: config.configured,
    authRequired: Boolean(config.accessKey),
    authenticated: isRequestAuthorized(req),
    version: '1.0.0',
  });
}
