import type { NextConfig } from 'next';

if (process.env.VERCEL && (!process.env.NEXT_PUBLIC_API_URL?.startsWith('https://') || !process.env.NEXT_PUBLIC_WS_URL?.startsWith('wss://'))) {
  throw new Error('Configure HTTPS API and WSS endpoints before deploying PINCUP');
}

const nextConfig: NextConfig = {
  outputFileTracingRoot: require("node:path").resolve(__dirname, "../.."),
  transpilePackages: ['@pincup/ui', '@pincup/types', '@pincup/sdk']
};

export default nextConfig;
