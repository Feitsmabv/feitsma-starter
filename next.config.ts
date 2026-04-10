import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  framework: 'nextjs',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
    minimumCacheTTL: 60,
    quality: 75,
  },
}

export default nextConfig
