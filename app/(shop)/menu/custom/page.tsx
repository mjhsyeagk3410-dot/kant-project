import { Suspense } from "react";
import { pool } from "@/lib/db";
import MenuDetail, {
  type MenuOptionItem,
  type OptionGroupKey,
} from "@/components/menu/MenuDetail";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const CUSTOM_MENU = {
  id: 9999,
  name: "나만의 커스텀 버거",
  description: "임시 커스텀 메뉴 테스트",
  basePrice: 7500,
  category: "소고기",
  imageUrl: undefined,
};

const OPTION_TYPES: readonly OptionGroupKey[] = [
  "bread",
  "patty",
  "topping",
  "drink",
  "side",
];

async function CustomMenuDetailLoader() {
  const { rows: optionRows } = await pool.query<MenuOptionItem>(
    `SELECT id, name, price, category, menu_type
     FROM public.menus
     WHERE menu_type = ANY($1::text[])
       AND status = 'on_sale'
     ORDER BY id ASC`,
    [[...OPTION_TYPES]],
  );

  const optionGroups: Record<OptionGroupKey, MenuOptionItem[]> = {
    bread: [],
    patty: [],
    topping: [],
    drink: [],
    side: [],
  };

  for (const row of optionRows) {
    if (row.menu_type in optionGroups) {
      optionGroups[row.menu_type as OptionGroupKey].push(row);
    }
  }

  const isLoggedIn = (await getSession()) !== null;

  return (
    <MenuDetail
      menu={CUSTOM_MENU}
      isLoggedIn={isLoggedIn}
      optionGroups={optionGroups}
    />
  );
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
