import { Suspense } from "react";
import MenuSection from "@/components/menu/MenuBanner"; // 파일명이 MenuSection.tsx라면 경로 확인

export default function Home() {
  return (
    <>
      <section className="mt-6 mb-8 sm:mt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-xl shadow-[6px_6px_0px_0px_#d1d5db]">
            <img
              src={"/banner/main-banner.png"}
              alt="BURGERLAB 랜덤커스텀메뉴 이벤트 배너"
              className="block h-auto w-full"
            />
          </div>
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
