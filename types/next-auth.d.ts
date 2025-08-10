import { DefaultSession } from 'next-auth';
import 'next-auth/jwt';
import { AccountProfile, AccountRole, EntityType } from '@/utils/api-core';

// Extended session interface with proper typing
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string; // Required by NextAuth
      userId: string; // entity_id from account
    } & DefaultSession['user'];
    account: AccountProfile;
    permissions: string[];
    accessToken: string;
    refreshToken: string;
    entity_type: EntityType;
    entity_id: string;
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
    entity_type: EntityType;
    entity_id: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    /** OpenID ID Token */
    idToken?: string;
    account: AccountProfile;
    permissions: string[];
    accessToken: string;
    refreshToken: string;
    entity_type: EntityType;
    entity_id: string;
  }
}
