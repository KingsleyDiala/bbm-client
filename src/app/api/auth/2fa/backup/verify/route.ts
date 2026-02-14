import { NextRequest } from 'next/server';
import { proxy2FARequest } from '../../proxy-helper';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/2fa/backup/verify
 * Proxy: Verify backup code during login → POST /api/v1/2fa/backup/verify
 */
export async function POST(request: NextRequest) {
  return proxy2FARequest(request, '/2fa/backup/verify');
}
