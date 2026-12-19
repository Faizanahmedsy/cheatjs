import type {NextConfig} from 'next';
import {BASE_PATH} from './src/lib/base-path';

const nextConfig: NextConfig = {
  // Served at ustadbillu.in/class (the ustadbillu project rewrites /class/* here).
  basePath: BASE_PATH || undefined,
  async redirects() {
    if (!BASE_PATH) return [];
    // Old cheatjs.vercel.app links (no /class) go to the same page on the new address (308, permanent).
    const host = [{ type: 'host' as const, value: 'cheatjs.vercel.app' }];
    return [
      { source: '/', has: host, destination: `https://ustadbillu.in${BASE_PATH}`, basePath: false as const, permanent: true },
      { source: `/:path((?!${BASE_PATH.slice(1)}(?:/|$)).*)`, has: host, destination: `https://ustadbillu.in${BASE_PATH}/:path`, basePath: false as const, permanent: true },
    ];
  },
  // Fully visual explainers are static pages in public/visual/<slug>/index.html.
  async rewrites() {
    return [{ source: '/visual/:slug', destination: '/visual/:slug/index.html' }];
  },
  /* config options here */
  // The AWS v2 pages read their Notion snapshots from content/aws-v2 at runtime.
  outputFileTracingIncludes: {
    '/aws-saa-v2': ['./content/aws-v2/**/*'],
    '/aws-saa-v2/[slug]': ['./content/aws-v2/**/*'],
    '/gen-ai': ['./content/gen-ai/**/*'],
    '/gen-ai/[slug]': ['./content/gen-ai/**/*'],
    '/search-index.json': ['./content/**/*'],
    '/flashcards': ['./content/**/*'],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
