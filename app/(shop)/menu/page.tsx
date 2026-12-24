import { Suspense } from "react";
import MenuSection from "@/components/menu/MenuBanner";

export default function MenuPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-gray-400">메뉴 불러오는 중...</div>}
    >
      <MenuSection />
    </Suspense>
  );
}
