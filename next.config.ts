import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 로컬 API 이미지와 html-to-image 변환 호환을 위해 기본 이미지 최적화 비활성화
  images: {
    unoptimized: true,
  },
  // ffmpeg-static 바이너리 경로가 번들링 중 변경되지 않도록 서버 외부 패키지로 지정
  serverExternalPackages: ["ffmpeg-static"],
};

export default nextConfig;
