import { Suspense } from "react";
import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import type { Menu } from "@/types/menu";
import MenuDetail from "@/components/menu/MenuDetail";
import { getSession } from "@/lib/session";

type PageProps = {
  params: Promise<{ menuId: string }>;
};

export const dynamic = "force-dynamic";

async function MenuDetailLoader({
  params,
}: {
  params: Promise<{ menuId: string }>;
}) {
  const { menuId: rawMenuId } = await params;
  const menuId = Number(rawMenuId);

  if (!Number.isInteger(menuId) || menuId <= 0) {
    notFound();
  }

  const { rows } = await pool.query<Menu>(
    `SELECT id, name, price, category, menu_type, image_url
     FROM public.menus
     WHERE id = $1
     LIMIT 1`,
    [menuId],
  );

  const menu = rows[0];
  if (!menu) {
    notFound();
  }

  type OptionRow = {
    id: number;
    name: string;
    price: number;
    category: string | null;
    menu_type: string;
  };

  const OPTION_TYPES = ["bread", "patty", "topping", "drink", "side"] as const;
  type OptionType = (typeof OPTION_TYPES)[number];

  const { rows: optionRows } = await pool.query<OptionRow>(
    `SELECT id, name, price, category, menu_type
     FROM public.menus
     WHERE menu_type = ANY($1::text[])
       AND status = 'on_sale'
     ORDER BY id ASC`,
    [[...OPTION_TYPES]],
  );

  const optionGroups: Record<OptionType, OptionRow[]> = {
    bread: [],
    patty: [],
    topping: [],
    drink: [],
    side: [],
  };

  for (const row of optionRows) {
    if (row.menu_type in optionGroups) {
      optionGroups[row.menu_type as OptionType].push(row);
    }
  }

  // TODO: 팀 인증(세션/쿠키/Supabase Auth) 확정 시 실제 검증 로직으로 교체
  const isLoggedIn = (await getSession()) !== null;

  const normalizedMenu = {
    id: menu.id,
    name: menu.name,
    description: "",
    basePrice: Number(menu.price ?? 0),
    category: menu.category ?? "버거",
    imageUrl: menu.image_url ?? undefined,
  };

  return (
    <MenuDetail
      menu={normalizedMenu}
      isLoggedIn={isLoggedIn}
      optionGroups={optionGroups}
    />
  );
}

export default function MenuDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl bg-white px-4 py-8">
      <Suspense
        fallback={
          <div className="py-12 text-center text-[14px] text-gray-500">
            메뉴 정보를 불러오는 중...
          </div>
        }
      >
        <MenuDetailLoader params={params} />
      </Suspense>
    </main>
  );
}
