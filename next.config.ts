import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow importing files from the backend directory
  serverExternalPackages: [],

  // Transpile backend source files
  transpilePackages: [],

  // Images: allow external avatars (dicebear, pravatar, etc.)
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'api.dicebear.com' },
      { protocol: 'https', hostname: 'i.pravatar.cc' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
};

export default nextConfig;
