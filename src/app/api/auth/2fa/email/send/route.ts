import { NextRequest } from 'next/server';
import { proxy2FARequest } from '../../proxy-helper';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/2fa/email/send
 * Proxy: Send email OTP → POST /api/v1/2fa/email/send
 */
export async function POST(request: NextRequest) {
  return proxy2FARequest(request, '/2fa/email/send');
}
