import { Suspense } from "react";
import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import MenuDetail, {
  type MenuOptionItem,
  type OptionGroupKey,
} from "@/components/menu/MenuDetail";
import { getSession } from "@/lib/session";

const OPTION_TYPES: readonly OptionGroupKey[] = [
  "bread",
  "patty",
  "topping",
  "drink",
  "side",
];

type CustomMenuRow = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  image_url: string | null;
};

async function CustomMenuDetailLoader() {
  const menuResult = await pool.query<CustomMenuRow>(
    `SELECT id, name, description, price, category, image_url
     FROM public.menus
     WHERE id = $1
       AND status = 'on_sale'`,
    [54],
  );

  const customRow = menuResult.rows[0];
  if (!customRow) {
    notFound();
  }

  const customMenu = {
    id: customRow.id,
    name: customRow.name,
    description: customRow.description ?? "직접 조합해 주문하는 커스텀 버거",
    basePrice: customRow.price,
    category: customRow.category ?? "소고기",
    imageUrl: customRow.image_url ?? undefined,
  };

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
      menu={customMenu}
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
