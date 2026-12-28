import { Suspense } from "react";
import HeroBanner from "@/components/menu/HeroBanner"; // 실제 파일 경로에 맞게 조정
import MenuSection from "@/components/menu/MenuBanner";

export default function Home() {
  return (
    <>
      <section className="mt-6 mb-8 sm:mt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <HeroBanner />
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
