import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { pagesOptions } from './pages-options';
import { authApiHelper } from '@/data/api/helper/auth';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    ...pagesOptions,
  },
  session: {
    strategy: 'jwt',
    maxAge: 12 * 60 * 60, // 12 hours
  },
  callbacks: {
    async jwt({ token, user }: { token: any; user?: any }) {
      // Store your custom tokens in the NextAuth JWT
      if (user) {
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.entity_type = user.entity_type;
        token.entity_id = user.entity_id;
        token.account = user.account;
        token.permissions = user.permissions || [];
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      // Make your custom tokens available in the session
      if (token.account) {
        session.accessToken = token.accessToken;
        session.refreshToken = token.refreshToken;
        session.entity_type = token.entity_type;
        session.entity_id = token.entity_id;
        session.account = token.account;
        session.permissions = token.permissions || [];
      }
      return session;
    },
  },
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials: any) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email und Passwort sind erforderlich');
        }

        try {
          // Use the modular authApiHelper for NextAuth-specific login
          const result = await authApiHelper.loginForNextAuth({
            email: credentials.email,
            password: credentials.password,
          });

          if (result.success && result.data.account) {
            const { account, permissions } = result.data;

            // Return user object that will be passed to JWT callback
            return {
              id: account.id,
              email: account.email,
              name: account.email, // NextAuth requires a name field
              entity_type: account.entity_type,
              entity_id: account.entity_id,
              userId: account.entity_id, // Required by User type
              accessToken: result.accessToken,
              refreshToken: result.refreshToken,
              account: account,
              permissions: permissions || [],
            };
          } else {
            // Authentication failed
            throw new Error(result.message || 'Ungültige Anmeldedaten');
          }
        } catch (error: any) {
          console.error('Authentication error:', error);

          // Handle different types of errors with proper structure
          if (error.response?.status === 429) {
            throw new Error(
              'Zu viele Anmeldeversuche. Bitte versuchen Sie es später erneut.'
            );
          } else if (error.response?.status === 401) {
            throw new Error('Ungültige E-Mail oder Passwort');
          } else if (error.response?.status === 403) {
            throw new Error(
              'Ihr Konto ist deaktiviert. Wenden Sie sich an den Administrator.'
            );
          } else if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
          } else if (error.message) {
            throw new Error(error.message);
          } else {
            throw new Error(
              'Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.'
            );
          }
        }
      },
    }),
  ],
  events: {
    async signOut() {
      try {
        // Add timeout to prevent hanging
        await authApiHelper.logoutForNextAuth();
      } catch (error: any) {
        // Don't throw the error to prevent NextAuth signOut from failing
        // The frontend logout should still work even if backend logout fails
        if (error.message === 'Backend logout timeout') {
          console.log(
            '⏰ Backend logout timed out - continuing with frontend logout'
          );
        } else {
          console.log(
            'ℹ️ Backend logout failed - continuing with frontend logout'
          );
        }
      }
    },
  },
  debug: process.env.NODE_ENV === 'development',
};
