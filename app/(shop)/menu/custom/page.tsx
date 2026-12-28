import { Suspense } from "react";
import MenuDetail from "@/components/menu/MenuDetail";
import { getSession } from "@/lib/session";

const CUSTOM_MENU = {
  id: 9999,
  name: "나만의 커스텀 버거",
  description: "임시 커스텀 메뉴 테스트",
  basePrice: 7500,
  category: "소고기",
  imageUrl: undefined,
};

async function CustomMenuDetailLoader() {
  const isLoggedIn = (await getSession()) !== null;
  return <MenuDetail menu={CUSTOM_MENU} isLoggedIn={isLoggedIn} />;
}

export default function CustomMenuDetailPage() {
  return (
    <main className="mx-auto w-full max-w-7xl bg-white px-4 py-8">
      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-gray-500">
            메뉴 정보를 불러오는 중...
          </div>
        }
      >
        <CustomMenuDetailLoader />
      </Suspense>
    </main>
  );
}
