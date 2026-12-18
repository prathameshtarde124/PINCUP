import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_PINCUP_ON_VERCEL: process.env.VERCEL === '1' ? '1' : '0' },
  outputFileTracingRoot: require("node:path").resolve(__dirname, "../.."),
  transpilePackages: ['@pincup/ui', '@pincup/types', '@pincup/sdk']
};

export default nextConfig;
