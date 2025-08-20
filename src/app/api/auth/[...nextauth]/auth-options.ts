import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { pagesOptions } from './pages-options';
import { authApiHelper } from '@/data/api/helper/auth';

/**
 * Enhanced refresh token handling with proper error management and debugging
 */
async function refreshAccessToken(token: any) {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;

    // Check if backend URL is configured
    if (!backendUrl) {
      throw new Error('Backend URL not configured');
    }

    // Check if we have the required tokens
    if (!token.accessToken || !token.refreshToken) {
      throw new Error('Missing tokens for refresh');
    }

    const response = await fetch(`${backendUrl}/accounts/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Cookie: `accessToken=${token.accessToken}; refreshToken=${token.refreshToken}`,
      },
      credentials: 'include',
    });

    if (!response.ok) {
      // If it's a 401, the refresh token is invalid, mark for re-login
      if (response.status === 401) {
        throw new Error('RefreshTokenExpired');
      }

      throw new Error(
        `Token refresh failed: ${response.status} ${response.statusText}`
      );
    }

    const setCookieHeader = response.headers.get('set-cookie');
    let newAccessToken = token.accessToken;
    let newRefreshToken = token.refreshToken;

    if (setCookieHeader) {
      const cookies = setCookieHeader.split(',').map((cookie) => cookie.trim());

      for (const cookie of cookies) {
        if (cookie.startsWith('accessToken=')) {
          newAccessToken = cookie.split('accessToken=')[1].split(';')[0];
        }
        if (cookie.startsWith('refreshToken=')) {
          newRefreshToken = cookie.split('refreshToken=')[1].split(';')[0];
        }
      }
    }

    return {
      ...token,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      accessTokenExpires: Date.now() + 15 * 60 * 1000, // 15 minutes
      error: null,
    };
  } catch (error: any) {
    return {
      ...token,
      error: 'RefreshAccessTokenError',
    };
  }
}

export const authOptions: NextAuthOptions = {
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
            // Include tokens so backend can access them via NextAuth JWT decryption
            return {
              id: account.entity_id,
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
          // Map errors to codes that the frontend expects
          if (error.response?.status === 429) {
            const customError = new Error('RATE_LIMITED');
            customError.name = 'RATE_LIMITED';
            throw customError;
          } else if (error.response?.status === 401) {
            const customError = new Error('INVALID_CREDENTIALS');
            customError.name = 'INVALID_CREDENTIALS';
            throw customError;
          } else if (error.response?.status === 403) {
            const customError = new Error('ACCOUNT_DEACTIVATED');
            customError.name = 'ACCOUNT_DEACTIVATED';
            throw customError;
          } else if (error.response?.data?.message) {
            // Check for specific backend error messages
            const message = error.response.data.message.toLowerCase();
            if (
              message.includes('not found') ||
              message.includes('keine konto')
            ) {
              const customError = new Error('ACCOUNT_NOT_FOUND');
              customError.name = 'ACCOUNT_NOT_FOUND';
              throw customError;
            } else if (
              message.includes('deactivated') ||
              message.includes('deaktiviert')
            ) {
              const customError = new Error('ACCOUNT_DEACTIVATED');
              customError.name = 'ACCOUNT_DEACTIVATED';
              throw customError;
            } else {
              const customError = new Error('AUTHENTICATION_FAILED');
              customError.name = 'AUTHENTICATION_FAILED';
              throw customError;
            }
          } else if (error.message) {
            // For generic errors from result.message
            const customError = new Error('INVALID_CREDENTIALS');
            customError.name = 'INVALID_CREDENTIALS';
            throw customError;
          } else {
            const customError = new Error('UNKNOWN_ERROR');
            customError.name = 'UNKNOWN_ERROR';
            throw customError;
          }
        }
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    ...pagesOptions,
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days to match backend refresh token duration
  },
  callbacks: {
    async redirect({ url, baseUrl }) {
      return url.startsWith(baseUrl)
        ? Promise.resolve(url)
        : Promise.resolve(baseUrl);
    },
    async jwt({ token, user, account }) {
      // Initial sign in
      if (user && account) {
        const newToken = {
          ...token,
          accessToken: (user as any).accessToken,
          accessTokenExpires: new Date(
            Date.now() + 15 * 60 * 1000
          ).toISOString(), // 15 minutes to match backend
          refreshToken: (user as any).refreshToken,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            entity_type: (user as any).entity_type,
            entity_id: (user as any).entity_id,
            userId: (user as any).userId,
            account: (user as any).account,
            permissions: (user as any).permissions || [],
          },
        };
        return newToken;
      }

      // Check if token has expired
      const now = Date.now();
      const expires =
        typeof token.accessTokenExpires === 'string'
          ? Date.parse(token.accessTokenExpires)
          : token.accessTokenExpires;

      // Return previous token if still valid (with 2 minute buffer before expiration)
      if (expires && now < expires - 2 * 60 * 1000) {
        return token;
      }

      // Access token has expired, try to refresh it
      try {
        const refreshed = await refreshAccessToken(token);

        if (refreshed.error) {
          return {
            ...token,
            error: 'RefreshAccessTokenError',
          };
        }

        return refreshed;
      } catch (error: any) {
        // If refresh token is expired, clear the session
        if (error.message === 'RefreshTokenExpired') {
          return {
            ...token,
            accessToken: null,
            refreshToken: null,
            user: null,
            error: 'RefreshTokenExpired',
          };
        }

        return {
          ...token,
          error: 'RefreshAccessTokenError',
        };
      }
    },
    async session({ session, token }: { session: any; token: any }) {
      // Debug logging for development
      // if (process.env.NODE_ENV === 'development') {
      //   console.log('🔍 Session callback - token status:', {
      //     hasToken: !!token,
      //     hasError: !!token?.error,
      //     error: token?.error,
      //     hasAccessToken: !!token?.accessToken,
      //     hasUser: !!token?.user,
      //   });
      // }

      // Handle refresh errors - force re-login
      if (
        token?.error === 'RefreshAccessTokenError' ||
        token?.error === 'RefreshTokenExpired'
      ) {
        return {
          ...session,
          error: token.error,
        };
      }

      // Pass token data to session
      if (token) {
        session.user = token.user || session.user;
        session.accessToken = token.accessToken;
        session.error = token.error;
      }

      return session;
    },
  },
  events: {
    async signOut() {
      try {
        // Add timeout to prevent hanging
        await authApiHelper.logoutForNextAuth();
      } catch (error: any) {
        // Continue with frontend logout even if backend logout fails
      }
    },
  },
  debug: process.env.NODE_ENV === 'development',
};
