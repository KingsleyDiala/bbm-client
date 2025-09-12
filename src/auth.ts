/**
 * Auth compatibility stub for migration from NextAuth to direct backend auth
 * This provides minimal compatibility for components that still reference @/auth
 */

import { NextRequest, NextResponse } from 'next/server';

// Stub auth function for server-side compatibility
export async function auth() {
  // In our new system, we don't have server-side auth sessions
  // All auth is handled client-side with cookies
  return null;
}

// Stub handlers for compatibility (not used in new system)
export const handlers = {
  GET: async (_req: NextRequest) => {
    return NextResponse.json(
      { error: 'Auth handlers not available' },
      { status: 404 }
    );
  },
  POST: async (_req: NextRequest) => {
    return NextResponse.json(
      { error: 'Auth handlers not available' },
      { status: 404 }
    );
  },
};

// Stub signIn/signOut for compatibility
export function signIn() {
  throw new Error('Use useAuth hook instead of NextAuth signIn');
}

export function signOut() {
  throw new Error('Use useAuth hook instead of NextAuth signOut');
}
