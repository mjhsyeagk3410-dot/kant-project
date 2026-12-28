import type { Metadata } from "next";

import { CartProvider } from "./(shop)/cart/CartContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "BURGER LAB",
  description: "나만의 커스텀 버거를 만드는 버거랩",
};

// 모든 페이지를 감싸는 틀 : 쇼핑몰·관리자가 함께 쓰는 것만 두기
// 쇼핑몰 헤더는 app/(shop)/layout.tsx, 관리자 헤더는 app/admin/(console)/layout.tsx
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="min-h-screen flex flex-col bg-white text-neutral-900">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
