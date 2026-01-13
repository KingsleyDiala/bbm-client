import './src/env.mjs';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

// Bundle analyzer for debugging
const withBundleAnalyzer =
  process.env.ANALYZE === 'true'
    ? (await import('@next/bundle-analyzer')).default({ enabled: true })
    : (config) => config;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Performance optimizations for faster builds
  swcMinify: true,
  // Remove console logs in production for cleaner output and smaller bundle
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // Skip type checking during build (run separately in CI if needed)
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    // optimizeCss disabled - causes out of memory errors on Vercel (8GB limit)
    // optimizeCss: true,
    optimizePackageImports: [
      // Icon libraries (major build time impact)
      'react-icons',
      'react-icons/pi',
      'react-icons/hi',
      'react-icons/io5',
      'react-icons/gi',
      'react-icons/fa',
      'lucide-react',
      '@heroicons/react',
      // UI Component libraries
      '@heroui/react',
      'rizzui',
      '@headlessui/react',
      '@radix-ui/react-alert-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-popover',
      // Tiptap editor (many extensions)
      '@tiptap/react',
      '@tiptap/extensions',
      '@tiptap/starter-kit',
      '@tiptap/pm',
      '@tiptap/extension-bubble-menu',
      '@tiptap/extension-character-count',
      '@tiptap/extension-color',
      '@tiptap/extension-highlight',
      '@tiptap/extension-image',
      '@tiptap/extension-link',
      '@tiptap/extension-placeholder',
      '@tiptap/extension-table',
      '@tiptap/extension-table-cell',
      '@tiptap/extension-table-header',
      '@tiptap/extension-table-row',
      '@tiptap/extension-task-item',
      '@tiptap/extension-task-list',
      '@tiptap/extension-text-align',
      '@tiptap/extension-text-style',
      '@tiptap/extension-typography',
      '@tiptap/extension-underline',
      // Charts and data visualization
      'recharts',
      // Animation
      'framer-motion',
      // Date utilities
      'date-fns',
      'date-fns-tz',
      // Calendar
      'react-big-calendar',
      // DnD
      '@dnd-kit/core',
      '@dnd-kit/sortable',
      '@dnd-kit/utilities',
      // React utilities
      'react-hook-form',
      'react-use',
      // Lodash (tree-shaking)
      'lodash',
    ],
  },
  // Enable build caching
  generateBuildId: async () => {
    return process.env.VERCEL_GIT_COMMIT_SHA || 'development';
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'randomuser.me',
        pathname: '/api/portraits/**',
      },
      {
        protocol: 'https',
        hostname: 'cloudflare-ipfs.com',
        pathname: '/ipfs/**',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
        pathname: '/u/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'flagcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'utfs.io',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 's3.amazonaws.com',
        pathname: '/redqteam.com/isomorphic-furyroad/public/**',
      },
      {
        protocol: 'https',
        hostname: 'ba-business-manager.s3.eu-central-1.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'isomorphic-furyroad.s3.amazonaws.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost:8000',
      },
    ],
  },
  reactStrictMode: false,
  // Ignore ESLint warnings during build (they are set to "warn" in .eslintrc.json)
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Standalone output for smaller deployment size and faster cold starts
  output: 'standalone',
  async headers() {
    return [
      {
        // Apply CSP to all pages to allow S3 iframe embedding
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://*.amazonaws.com https://randomuser.me https://cloudflare-ipfs.com https://avatars.githubusercontent.com https://picsum.photos https://flagcdn.com https://utfs.io https://images.unsplash.com",
              "font-src 'self' data:",
              "frame-src 'self' https://*.amazonaws.com https://ba-business-manager-private.s3.eu-central-1.amazonaws.com https://ba-business-manager.s3.eu-central-1.amazonaws.com",
              "connect-src 'self' https://*.amazonaws.com http://localhost:* https://localhost:* " + (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'),
              "media-src 'self' https://*.amazonaws.com",
              "object-src 'self' https://*.amazonaws.com",
            ].join('; '),
          },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          {
            key: 'Access-Control-Allow-Origin',
            value: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET,OPTIONS,PATCH,DELETE,POST,PUT',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value:
              'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization',
          },
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(withNextIntl(nextConfig));
