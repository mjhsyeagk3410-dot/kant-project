import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";

import AuthLinks from "@/components/layout/AuthLinks";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={notoSanKr.variable}>
      <body className="min-h-screen flex flex-col bg-white text-neutral-900 font-sans">
        <CartProvider>
          {/* 공통 헤더 */}
          <header className="mx-auto w-full max-w-7xl border-b border-neutral-200 bg-white px-4">
            <div className="flex h-16 items-center justify-between">
              {/* 왼쪽: 로고 + 메인 내비게이션 */}
              <div className="flex items-center gap-10">
                <Link href="/?reset=1" className="shrink-0">
                  <Image
                    src="/burgerlab-logo.png"
                    alt="버거랩 홈"
                    width={4000}
                    height={1523}
                    className="h-10 w-auto"
                    priority
                  />
                </Link>

                <nav className="flex items-center gap-6 text-base font-bold text-neutral-900">
                  <Link
                    href="/menu"
                    className="hover:text-[#7B1E26] transition-colors"
                  >
                    메뉴
                  </Link>
                  {/* <Link
                    href="/events"
                    className="hover:text-[#7B1E26] transition-colors"
                  >
                    이벤트
                  </Link> */}
                </nav>
              </div>

              {/* 오른쪽: 회원 영역(AuthLinks) + 장바구니 + 결제내역 */}
              <div className="flex items-center gap-4 text-sm font-medium text-neutral-700">
                <Suspense fallback={null}>
                  <AuthLinks />
                </Suspense>
                <Link
                  href="/cart"
                  className="hover:text-neutral-900 transition-colors"
                >
                  장바구니
                </Link>
                <Link
                  href="/orders"
                  className="hover:text-neutral-900 transition-colors"
                >
                  결제내역
                </Link>
              </div>
            </div>
          </header>

          {/* 페이지별 콘텐츠 영역 (배너 + 메인 콘텐츠는 page.tsx에서 작성) */}
          <main className="flex-1 pt-6 sm:pt-8">{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}
