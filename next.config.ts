import type {NextConfig} from 'next';
import {BASE_PATH} from './src/lib/base-path';

const nextConfig: NextConfig = {
  // Served at ustadbillu.in/class (the ustadbillu project rewrites /class/* here).
  basePath: BASE_PATH || undefined,
  // Added to every built file's address (?dpl=r10). Bump it if a network cache ever holds a bad copy of a built file:
  // on 27 Dec 2026 ustadbillu.in kept error copies of files asked for while a release was still going live.
  deploymentId: 'r10',
  async redirects() {
    if (!BASE_PATH) return [];
    // Old cheatjs.vercel.app links (no /class) go to the same page on the new address (308, permanent).
    const host = [{ type: 'host' as const, value: 'cheatjs.vercel.app' }];
    return [
      { source: '/', has: host, destination: `https://ustadbillu.in${BASE_PATH}`, basePath: false as const, permanent: true },
      { source: `/:path((?!${BASE_PATH.slice(1)}(?:/|$)).*)`, has: host, destination: `https://ustadbillu.in${BASE_PATH}/:path`, basePath: false as const, permanent: true },
    ];
  },
  // Font files never change, so browsers may keep them.
  async headers() {
    return [{ source: '/visual/fonts/:file*.woff2', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
  // Fully visual explainers are static pages in public/visual/<slug>/index.html.
  async rewrites() {
    return [{ source: '/visual/:slug', destination: '/visual/:slug/index.html' }];
  },
  // The AWS v2 pages read their Notion snapshots from content/aws-v2 at runtime.
  outputFileTracingIncludes: {
    '/aws-saa-v2': ['./content/aws-v2/**/*'],
    '/aws-saa-v2/[slug]': ['./content/aws-v2/**/*'],
    '/gen-ai': ['./content/gen-ai/**/*'],
    '/gen-ai/[slug]': ['./content/gen-ai/**/*'],
    '/search-index.json': ['./content/**/*'],
    '/flashcards': ['./content/**/*'],
  },
  // Lint is run by hand (pnpm lint). Type errors do stop a build.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
