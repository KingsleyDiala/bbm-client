import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: 'BBM-Auth',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email und Passwort sind erforderlich');
        }

        try {
          // Call our login API route instead of direct backend call
          const response = await fetch(
            `${process.env.NEXTAUTH_URL}/api/auth/login`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email: credentials.email as string,
                password: credentials.password as string,
              }),
              credentials: 'include',
            }
          );

          if (response.ok) {
            const result = (await response.json()) as {
              success: boolean;
              data: {
                account: any;
                permissions: any[];
                tokenInfo: {
                  accessTokenExpiresIn: number;
                  refreshTokenExpiresIn: number;
                };
                accessToken: string;
                refreshToken: string;
              };
              message?: string;
            };

            if (result.success && result.data.account) {
              const {
                account,
                permissions,
                tokenInfo,
                accessToken,
                refreshToken,
              } = result.data;

              // Return user object that will be passed to JWT callback
              // Tokens are now already set as cookies by the API route
              return {
                id: account.entity_id,
                email: account.email,
                name: account.email, // Auth.js requires a name field
                entityType: account.entity_type,
                entityId: account.entity_id,
                userId: account.entity_id, // Required by User type
                accessToken: accessToken,
                refreshToken: refreshToken,
                accessTokenMaxAge: tokenInfo.accessTokenExpiresIn,
                refreshTokenMaxAge: tokenInfo.refreshTokenExpiresIn,
                account: account,
                permissions: permissions || [],
              };
            } else {
              throw new Error(result.message || 'Ungültige Anmeldedaten');
            }
          } else {
            const errorData = (await response.json().catch(() => ({}))) as {
              error?: string;
            };
            throw new Error(errorData.error || 'Login failed');
          }
        } catch (error: any) {
          // Map errors to codes that the frontend expects
          if (error.message?.includes('Too many login attempts')) {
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
  session: {
    strategy: 'jwt',
    // Dynamic maxAge will be handled in session callback
    maxAge: 6 * 60 * 60, // Default 6 hours
  },
  pages: {
    signIn: '/auth/sign-in',
    error: '/auth/error',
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

    async jwt({ token, user }) {
      if (user) {
        // First-time login, save tokens and expiration info
        const refreshTokenMaxAgeSeconds = Math.floor(
          (user as any).refreshTokenMaxAge / 1000
        );

        // Calculate actual expiration timestamps
        const jwtTokenExpiresAt = Date.now() + (user as any).refreshTokenMaxAge;
        const accessTokenExpiresAt =
          Date.now() + (user as any).accessTokenMaxAge;

        return {
          ...token,
          accessToken: (user as any).accessToken,
          refreshToken: (user as any).refreshToken,
          refreshTokenMaxAge: refreshTokenMaxAgeSeconds,
          accessTokenExpiresAt,
          expiresAt: jwtTokenExpiresAt, // JWT token expires with refresh token
          sessionExpiresAt: jwtTokenExpiresAt, // Track session expiry for sync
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
      }

      // Check if refresh token has expired by comparing with current time
      if (token.expiresAt && Date.now() > token.expiresAt) {
        // Return null to trigger logout
        return null;
      }

      // NO TOKEN REFRESH IN JWT CALLBACK - handled by API client interceptor
      // This eliminates race conditions and complexity
      return token;
    },

    async session({ session, token }) {
      // Pass token data to session
      if (token?.user) {
        session.user = token.user as any;
        session.accessToken = token.accessToken as string;
        (session as any).refreshToken = token.refreshToken as string;
        (session as any).expiresAt = token.accessTokenExpiresAt as number;

        // 🔥 CRITICAL: Dynamically set session expiry based on refresh token
        if (
          token.sessionExpiresAt &&
          typeof token.sessionExpiresAt === 'number'
        ) {
          const sessionExpiresDate = new Date(token.sessionExpiresAt);
          (session as any).expires = sessionExpiresDate.toISOString();

          // Calculate remaining time
          const maxAgeSeconds = Math.floor(
            (token.sessionExpiresAt - Date.now()) / 1000
          );
          (session as any).maxAge = Math.max(0, maxAgeSeconds);

          // Add session info for monitoring
          const timeUntilExpiry = token.sessionExpiresAt - Date.now();
          (session as any).sessionInfo = {
            expiresAt: token.sessionExpiresAt,
            timeUntilExpiry: Math.max(0, timeUntilExpiry),
            isExpiringSoon: timeUntilExpiry < 5 * 60 * 1000, // Less than 5 minutes
          };
        } else if (
          token.refreshTokenMaxAge &&
          typeof token.refreshTokenMaxAge === 'number'
        ) {
          // Fallback to original logic
          const now = Math.floor(Date.now() / 1000);
          const refreshTokenExpiresAt = now + token.refreshTokenMaxAge;
          (session as any).expires = new Date(
            refreshTokenExpiresAt * 1000
          ).toISOString();
          (session as any).maxAge = token.refreshTokenMaxAge;
        }
      }

      return session;
    },
  },
  events: {
    async signOut() {
      try {
        // Call our logout API route instead of direct backend call
        await fetch(`${process.env.NEXTAUTH_URL}/api/auth/logout`, {
          method: 'POST',
          credentials: 'include',
        });
      } catch (error: any) {
        // Continue with frontend logout even if backend logout fails
        console.error('Backend logout failed:', error);
      }
    },
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-authjs.session-token'
          : 'authjs.session-token',
      options: {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    callbackUrl: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-authjs.callback-url'
          : 'authjs.callback-url',
      options: {
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    csrfToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Host-authjs.csrf-token'
          : 'authjs.csrf-token',
      options: {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  debug: process.env.NODE_ENV === 'development',
});
