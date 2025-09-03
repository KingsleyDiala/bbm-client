import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { pagesOptions } from './pages-options';
import { authApiHelper } from '@/data/api/helper/auth';

/**
 * Refresh access token following NextAuth's official recommended approach
 */
async function refreshAccessToken(token: any) {
  if (!token.refreshToken) {
    console.error('refreshAccessToken: Missing refreshToken in token object.');
    throw new TypeError(
      'refreshAccessToken: Missing refreshToken in token object. This may indicate the user session has expired or was not properly initialized. Please ensure the user is authenticated and try again.'
    );
  }

  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!backendUrl) {
      console.error('Backend URL not configured');
      throw new Error('Backend URL not configured');
    }

    console.log(`🔄 Refreshing token at ${backendUrl}/accounts/refresh-token`);

    const response = await fetch(`${backendUrl}/accounts/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Cookie: `accessToken=${token.accessToken}; refreshToken=${token.refreshToken}`,
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      cache: 'no-cache',
    });

    // Log response headers for debugging
    const allHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      allHeaders[key] = value;
    });
    console.log('🔍 Refresh token response headers:', allHeaders);

    const tokensOrError = await response.json();

    if (!response.ok) {
      console.error('❌ Token refresh failed:', tokensOrError);
      throw tokensOrError;
    }

    // Parse new tokens from response
    const setCookieHeader = response.headers.get('set-cookie');
    let newAccessToken = token.accessToken;
    let newRefreshToken = token.refreshToken;

    // Log the Set-Cookie header
    console.log('🍪 Set-Cookie header:', setCookieHeader);

    if (setCookieHeader) {
      const cookies = setCookieHeader.split(',').map((cookie) => cookie.trim());

      for (const cookie of cookies) {
        if (cookie.startsWith('accessToken=')) {
          newAccessToken = cookie.split('accessToken=')[1].split(';')[0];
          console.log('✅ Got new access token');
        }
        if (cookie.startsWith('refreshToken=')) {
          newRefreshToken = cookie.split('refreshToken=')[1].split(';')[0];
          console.log('✅ Got new refresh token');
        }
      }
    } else {
      console.log('⚠️ No Set-Cookie header in refresh response');
    }

    return {
      ...token,
      accessToken: newAccessToken,
      expiresAt: Math.floor(Date.now() / 1000 + 15 * 60), // 15 minutes in seconds
      // Some providers only issue refresh tokens once, so preserve if we did not get a new one
      refreshToken: newRefreshToken ? newRefreshToken : token.refreshToken,
    };
  } catch (error) {
    console.error('Error refreshing access_token', error);
    // If we fail to refresh the token, return an error so we can handle it on the page
    return {
      ...token,
      error: 'RefreshTokenError',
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
              entityType: account.entity_type,
              entityId: account.entity_id,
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
      // If it's a sign-in page, always allow it
      if (url.includes('/auth/sign-in')) {
        return url.startsWith(baseUrl) ? url : `${baseUrl}/auth/sign-in`;
      }

      // For other URLs, only allow URLs from same origin
      if (url.startsWith(baseUrl)) {
        return url;
      }

      // Default to base URL for external URLs
      return baseUrl;
    },
    async jwt({ token, user, account }) {
      if (account && user) {
        // First-time login, save the access_token, its expiry and the refresh_token
        return {
          ...token,
          accessToken: (user as any).accessToken,
          expiresAt: Math.floor(Date.now() / 1000 + 15 * 60), // 15 minutes in seconds
          refreshToken: (user as any).refreshToken,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            entityType: (user as any).entityType,
            entityId: (user as any).entityId,
            userId: (user as any).userId,
            account: (user as any).account,
            permissions: (user as any).permissions || [],
          },
        };
      } else if (
        token.expiresAt &&
        Date.now() < (token.expiresAt - 120) * 1000
      ) {
        // Subsequent logins, but the access_token is still valid (with 2-minute buffer)
        return token;
      } else {
        // Subsequent logins, but the access_token has expired, try to refresh it
        return await refreshAccessToken(token);
      }
    },
    async session({ session, token }: { session: any; token: any }) {
      // Handle refresh errors - force re-login by setting session error
      if (token?.error === 'RefreshTokenError') {
        session.error = token.error;
        return session;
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
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-next-auth.session-token'
          : 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // Use 'none' in production for cross-origin
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        domain:
          process.env.NODE_ENV === 'production'
            ? process.env.NEXTAUTH_DOMAIN || undefined
            : undefined,
      },
    },
    callbackUrl: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-next-auth.callback-url'
          : 'next-auth.callback-url',
      options: {
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // Use 'none' in production for cross-origin
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        domain:
          process.env.NODE_ENV === 'production'
            ? process.env.NEXTAUTH_DOMAIN || undefined
            : undefined,
      },
    },
    csrfToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Host-next-auth.csrf-token'
          : 'next-auth.csrf-token',
      options: {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // Use 'none' in production for cross-origin
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        domain:
          process.env.NODE_ENV === 'production'
            ? process.env.NEXTAUTH_DOMAIN || undefined
            : undefined,
      },
    },
  },
  debug: process.env.NODE_ENV === 'development',
};
