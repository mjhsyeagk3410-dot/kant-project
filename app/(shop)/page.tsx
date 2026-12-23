import { Suspense } from "react";
import MenuCatalog from "@/components/menu/MenuCatalog";
import { pool } from "@/lib/db";
import type { DbBurgerCategory, Menu, MenuType } from "@/types/menu";

export type PattyBadgeItem = {
  id: number;
  name: string;
  image_url: string | null;
};

type MenuRow = {
  id: number;
  name: string;
  price: number;
  menu_type: string | null;
  category: DbBurgerCategory | null;
  image_url: string | null;
};

const MENU_TYPES: readonly MenuType[] = [
  "bread",
  "burger",
  "drink",
  "patty",
  "side",
  "topping",
];

function toMenuType(value: string | null): MenuType {
  if (value && (MENU_TYPES as readonly string[]).includes(value)) {
    return value as MenuType;
  }
  return "burger";
}

async function MenuSection() {
  const result = await pool.query<MenuRow>(`
    SELECT
      id,
      name,
      price,
      menu_type,
      category,
      image_url
    FROM public.menus
    ORDER BY id ASC
  `);

  const pattyBadges: PattyBadgeItem[] = result.rows
    .filter((row) => row.menu_type === "patty")
    .map((row) => ({
      id: row.id,
      name: row.name,
      image_url: row.image_url,
    }));

  const initialMenus: Menu[] = result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    price: row.price,
    menu_type: toMenuType(row.menu_type),
    category: row.category,
    image_url: row.image_url,
  }));

  return <MenuCatalog initialMenus={initialMenus} pattyBadges={pattyBadges} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={<div className="p-6 text-gray-400">메뉴 불러오는 중...</div>}
    >
      <MenuSection />
    </Suspense>
  );
}
