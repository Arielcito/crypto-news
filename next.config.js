const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

const isProd = process.env.NODE_ENV === 'production';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // El optimizador de Vercel Hobby agotó la cuota y respondía 402 a cada
    // imagen, y sharp rompe "Collecting build traces" con Next 14.0.4. Las
    // imágenes se redimensionan y pasan a WebP con un proxy externo: ver
    // lib/image-loader.ts.
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*',
      }
    ],
  },
  output: 'standalone',
  experimental: {
    // El SDK de Anthropic va afuera del bundle: el minificador SWC de Next 14.0
    // le rompe una regex (`toolsets/sanitize`) y la ruta de ingesta no carga.
    serverComponentsExternalPackages: ['@vercel/blob', 'undici', '@anthropic-ai/sdk'],
  },
  env: {
    NEXT_PUBLIC_DOMAIN: process.env.NEXT_PUBLIC_DOMAIN || process.env.VERCEL_URL || 'localhost',
  },
  async headers() {
    return [
      {
        source: '/favicons/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: isProd
              ? 'public, max-age=86400, stale-while-revalidate=604800'
              : 'no-cache, no-store, must-revalidate',
          },
        ],
      },
      {
        source: '/:path*\\.(png|jpg|jpeg|svg|ico|js|css|woff|woff2|webp|avif)',
        headers: [
          {
            key: 'Cache-Control',
            value: isProd
              ? 'public, max-age=31536000, immutable'
              : 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/:category/qu-es-bitcoin-por-qu-es-escaso-y-c-mo-empezar-la-charla-con-armel-de-amorrortu-en-sin-vueltas-by-grabrfi',
        destination: '/adopcion-de-cripto/grabrfi-bitcoin-argentina-sin-vueltas-entender-bitcoin-desde-cero',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [];
  },
  ...(isProd
    ? {}
    : {
        logging: {
          fetches: {
            fullUrl: true,
          },
        },
      }),
};

module.exports = withBundleAnalyzer(nextConfig);
