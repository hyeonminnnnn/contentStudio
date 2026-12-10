import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Content Studio — 슬라이드툰 & 3D 릴스 제작 대시보드",
  description:
    "인스타그램 슬라이드툰과 3D 클레이 릴스를 빠르게 제작·Export하는 로컬 스튜디오",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Dongle:wght@400;700&family=Gaegu:wght@400;700&family=Hi+Melody&family=Noto+Sans+KR:wght@400;500;700&display=swap"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-stone-950 text-stone-100 antialiased selection:bg-amber-400/30">
        {children}
      </body>
    </html>
  );
}
