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
  },
}

export default nextConfig
