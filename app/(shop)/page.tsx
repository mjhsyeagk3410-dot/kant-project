import { Suspense } from "react";
import Link from "next/link";
import MenuSection from "@/components/menu/MenuBanner";

export default function Home() {
  return (
    <>
      <section className="mt-6 mb-8 sm:mt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/menu/custom"
            aria-label="커스텀 버거 상세 페이지로 이동"
            className="block overflow-hidden rounded-xl shadow-[6px_6px_0px_0px_#d1d5db] transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8D262F]"
          >
            <img
              src="/banner/main-banner.png"
              alt="BURGERLAB 랜덤커스텀메뉴 이벤트 배너"
              className="block h-auto w-full"
            />
          </Link>
        </div>
      </section>

      <Suspense
        fallback={<div className="p-6 text-gray-400">메뉴 불러오는 중...</div>}
      >
        <MenuSection />
      </Suspense>
    </>
  );
}
