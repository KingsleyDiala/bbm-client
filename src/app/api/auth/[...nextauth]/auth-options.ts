import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { pagesOptions } from './pages-options';
import { ApiCore } from '@/utils/api-core';
import { toCamelCase } from '@/utils/toCamelCase';
import { setCookie } from 'cookies-next';



const api = new ApiCore();

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  // debug: process.env.NODE_ENV === 'development',
  pages: {
    ...pagesOptions,
  },
  session: {
    strategy: 'jwt',
    maxAge: 1 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async session({ session, token }: { session: any; token: any }) {
      return {
        ...session,
        user: {
          ...token.user,
          id: token.idToken as string,
        },
      };
    },
    async jwt({ token, user }: { token: any; user: any }) {
      if (user) {
        // return user as JWT
        token.user = user;
        token.apiToken = user.apiToken;

        setCookie('jwt', token.apiToken, { maxAge: 1 * 24 * 60 * 60 });
      }
      return token;
    },
    async redirect({ url, baseUrl }) {
      const parsedUrl = new URL(url, baseUrl);
      if (parsedUrl.searchParams.has('callbackUrl')) {
        return `${baseUrl}${parsedUrl.searchParams.get('callbackUrl')}`;
      }
      if (parsedUrl.origin === baseUrl) {
        return url;
      }
      return baseUrl;
    },
  },
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {},
      async authorize(credentials: any) {
        const { email, password } = credentials;
        const url = `${process.env.API_URL}/auth/login`;

        try {
          // Make api call to login
          const response = await api.create(url, {
            email: email,
            password: password,
          });
          // If no error and we have user data, return it
          if (response.status === 200) {
            const convertedUser = toCamelCase(response.data);
            return convertedUser;
          } else {
            return null;
          }
        } catch (error: any) {
          console.error('API request failed:', error.message);
          console.error(error.response.data);
        }
      },
    }),
  ],
};
