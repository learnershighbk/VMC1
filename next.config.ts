import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        hostname: '**',
      },
    ],
  },
  // 모든 페이지를 동적 렌더링으로 설정
  output: 'standalone',
  // 정적 생성 비활성화
  generateBuildId: async () => {
    return 'build-cache-buster-' + Date.now();
  },
};

export default nextConfig;
