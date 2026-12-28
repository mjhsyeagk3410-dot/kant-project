import type { Metadata } from "next";

import { CartProvider } from "./(shop)/cart/CartContext";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSanKr = Noto_Sans_KR({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-sans-kr",
});

export const metadata: Metadata = {
  title: "BURGER LAB",
  description: "나만의 커스텀 버거를 만드는 버거랩",
};

// 모든 페이지를 감싸는 틀 : 쇼핑몰·관리자가 함께 쓰는 것만 두기
// 쇼핑몰 헤더는 app/(shop)/layout.tsx, 관리자 헤더는 app/admin/(console)/layout.tsx
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={notoSanKr.variable}>
      <body className="min-h-screen flex flex-col bg-white text-neutral-900 font-sans">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
