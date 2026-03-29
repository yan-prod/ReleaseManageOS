import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Webpack config to avoid symlinks (OneDrive can't handle them)
  webpack: (config) => {
    config.snapshot = {
      ...(config.snapshot ?? {}),
      managedPaths: [],
    }
    return config
  },
}

export default nextConfig
