// import { addMinutes } from 'date-fns'; // No longer needed, using ISO UTC
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { pagesOptions } from './pages-options';
import { authApiHelper } from '@/data/api/helper/auth';

/**
 * Refreshes the access token using the backend refresh endpoint.
 * Returns a new token object with updated accessToken, accessTokenExpires, and refreshToken.
 * If refresh fails, returns the old token with an error property.
 */
async function refreshAccessToken(token: any) {
  try {
    const cookieHeader = `accessToken=${token.accessToken}; refreshToken=${token.refreshToken}`;
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;
    const response = await fetch(`${backendUrl}/accounts/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        cookie: cookieHeader,
      },
      credentials: 'include',
    });
    if (!response.ok) {
      throw await response.json();
    }
    const setCookie = response.headers.get('set-cookie');
    let newAccessToken = token.accessToken;
    let newRefreshToken = token.refreshToken;
    // Set accessTokenExpires to 15 minutes from now in UTC ISO format
    const newAccessTokenExpires = new Date(
      Date.now() + 15 * 60 * 1000
    ).toISOString();
    if (setCookie) {
      const cookiesArr = setCookie.split(',');
      for (const cookieStr of cookiesArr) {
        const parts = cookieStr.split(';').map((p) => p.trim());
        const mainPart = parts[0];
        if (mainPart.startsWith('accessToken=')) {
          newAccessToken = mainPart.replace('accessToken=', '');
        }
        if (mainPart.startsWith('refreshToken=')) {
          newRefreshToken = mainPart.replace('refreshToken=', '');
        }
      }
    }
    return {
      accessToken: newAccessToken,
      accessTokenExpires: newAccessTokenExpires,
      refreshToken: newRefreshToken,
      user: token.user,
      isNew: true,
    };
  } catch (error) {
    return {
      accessToken: token.accessToken,
      accessTokenExpires: token.accessTokenExpires,
      refreshToken: token.refreshToken,
      user: token.user,
      isNew: false,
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
          // ...existing error handling code (no debug logs)...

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
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    ...pagesOptions,
  },
  session: {
    strategy: 'jwt',
    maxAge: 12 * 60 * 60, // 12 hours
  },
  callbacks: {
    async redirect({ url, baseUrl }) {
      return url.startsWith(baseUrl)
        ? Promise.resolve(url)
        : Promise.resolve(baseUrl);
    },
    async jwt({ token, user }) {
      // Initial sign in
      if (user) {
        return {
          accessToken: user.accessToken,
          accessTokenExpires: new Date(
            Date.now() + 15 * 60 * 1000
          ).toISOString(), // ISO string in UTC
          refreshToken: user.refreshToken,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            entity_type: user.entity_type,
            entity_id: user.entity_id,
            userId: user.userId,
            account: user.account,
            permissions: user.permissions || [],
          },
        };
      }

      // Return previous token if the access token has not expired yet
      if (typeof token.accessTokenExpires === 'string') {
        const now = Date.now();
        const expires = Date.parse(token.accessTokenExpires);
        if (now < expires - 2 * 60 * 1000) {
          // 2 minutes before expiration
          // Always return a JWT object with all required properties
          return {
            accessToken: token.accessToken,
            accessTokenExpires: token.accessTokenExpires,
            refreshToken: token.refreshToken,
            user: token.user,
          };
        }
      }

      // Access token has expired, try to update it
      const refreshed = await refreshAccessToken(token);
      // Always return a JWT object with required properties
      return {
        accessToken: refreshed.accessToken,
        accessTokenExpires: refreshed.accessTokenExpires,
        refreshToken: refreshed.refreshToken,
        user: refreshed.user,
      };
    },
    async session({ session, token }: { session: any; token: any }) {
      if (token) {
        session.user = token.user;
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
