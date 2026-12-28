import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import AuthLinks from "@/components/layout/AuthLinks";

// 쇼핑몰 헤더 : 로고 + 메뉴 / 로그인 정보 + 장바구니 + 결제내역
export default function ShopHeader() {
  return (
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
  );
}
