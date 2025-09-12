import { DefaultSession } from 'next-auth';
import 'next-auth/jwt';
import { AccountProfile, AccountRole, EntityType } from '@/utils/api-core';

// Extended session interface with proper typing
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      entityType: EntityType;
      entityId: string;
      userId: string;
      account: AccountProfile;
      permissions: string[];
    };
    accessToken?: string;
    expiresAt?: number;
    error?: 'RefreshTokenError';
  }

  interface User {
    id: string;
    email: string;
    name: string;
    account: AccountProfile;
    userId: string;
    permissions: string[];
    accessToken: string;
    refreshToken: string;
    entityType: EntityType;
    entityId: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string;
    expiresAt?: number;
    refreshToken?: string;
    error?: 'RefreshTokenError';
    user?: {
      id: string;
      email: string;
      name: string;
      entityType: string;
      entityId: string;
      userId: string;
      account: any;
      permissions: string[];
    };
  }
}
