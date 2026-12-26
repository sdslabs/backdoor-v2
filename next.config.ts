import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  async rewrites() {
    const origin = process.env.HYDRA_ORIGIN;
    return origin
      ? ['/api', '/auth'].map((prefix) => ({
          source: prefix + '/:path*',
          destination: origin + prefix + '/:path*',
        }))
      : [];
  },
  redirects: async () => {
    return [
      {
        source: '/dashboard',
        destination: '/dashboard/challenge',
        permanent: true,
      },
    ];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  devIndicators: false,
};

export default nextConfig;
