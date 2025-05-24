import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { pagesOptions } from './pages-options';
import { ApiCore } from '@/utils/api-core';
import axios from 'axios';

const api = new ApiCore();

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    ...pagesOptions,
  },
  session: {
    strategy: 'jwt',
    maxAge: 12 * 60 * 60,
  },
  callbacks: {
    async session({ session, token }: { session: any; token: any }) {
      return {
        ...session,
        user: {
          ...token.user,
        },
      };
    },
    async jwt({ token, user }: { token: any; user: any }) {
      if (user) {
        token.user = user;
        token.apiToken = user.apiToken;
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
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        userAgent: { label: 'User-Agent', type: 'text' },
      },
      async authorize(credentials: any) {
        const { email, password, userAgent } = credentials;
        const url = `${process.env.API_URL}/auth/login`;

        try {
          axios.defaults.headers.common['X-Client-User-Agent'] = userAgent;
          const response = await api.create(url, {
            email,
            password,
          });
          if (response.status === 200) {
            return response.data;
          }
          throw new Error(response.data.message);
        } catch (error: any) {
          console.error('API request failed:', error.message);
          console.error(error.response?.data);
          return null;
        }
      },
    }),
  ],
};
