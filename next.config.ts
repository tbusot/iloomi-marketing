import type { NextConfig } from "next";

// hiro.iloomi.com is the site for the Hiro app: plain pages in public/hiro,
// without this site's header, footer or analytics.
const hiroHost = [{ type: 'host' as const, value: 'hiro.iloomi.com' }];

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', has: hiroHost, destination: '/hiro/index.html' },
        { source: '/support', has: hiroHost, destination: '/hiro/support.html' },
        { source: '/privacy', has: hiroHost, destination: '/hiro/privacy.html' },
        { source: '/family', has: hiroHost, destination: '/hiro/family.html' },
        // Lets links to /family open the app.
        { source: '/.well-known/apple-app-site-association', has: hiroHost, destination: '/hiro/app-links.json' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      {
        source: '/:path((?!hiro/|support$|privacy$|family$|_next/|_vercel/|\\.well-known/).+)',
        has: hiroHost,
        destination: '/',
        permanent: false,
      },
    ];
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
};

export default nextConfig;
