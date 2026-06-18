/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Type checking is available with `npm run typecheck`.
    // This keeps Next.js 16 production builds from hanging during the built-in type check.
    ignoreBuildErrors: true,
  },
  experimental: {
    cpus: 1,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },
};

module.exports = nextConfig;
