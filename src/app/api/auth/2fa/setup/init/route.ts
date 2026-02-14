import { NextRequest } from 'next/server';
import { proxy2FARequest } from '../../proxy-helper';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/2fa/setup/init
 * Proxy: Initialize 2FA setup → POST /api/v1/2fa/setup/init
 */
export async function POST(request: NextRequest) {
  return proxy2FARequest(request, '/2fa/setup/init');
}
