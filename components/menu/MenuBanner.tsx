import { pool } from "@/lib/db";
import MenuCatalog from "@/components/menu/MenuCatalog";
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
  created_at: string | Date | null;
};

type SalesCountRow = {
  menu_id: number;
  sold_count: number;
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

export default async function MenuSection() {
  const [result, salesResult] = await Promise.all([
    pool.query<MenuRow>(`
      SELECT
        id,
        name,
        price,
        menu_type,
        category,
        image_url,
        created_at
      FROM public.menus
      WHERE status = 'on_sale'
      ORDER BY id ASC
    `),
    pool.query<SalesCountRow>(`
      SELECT
        oi.menu_id,
        COALESCE(SUM(oi.quantity), 0)::int AS sold_count
      FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      WHERE o.status <> '취소'
        AND oi.menu_id IS NOT NULL
      GROUP BY oi.menu_id
    `),
  ]);

  const pattyBadges: PattyBadgeItem[] = result.rows
    .filter((row) => row.menu_type === "patty")
    .map((row) => ({
      id: row.id,
      name: row.name,
      image_url: row.image_url,
    }));

  const salesCountByMenuId: Record<number, number> = {};
  for (const row of salesResult.rows) {
    salesCountByMenuId[row.menu_id] = row.sold_count;
  }

  const initialMenus: Menu[] = result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    price: row.price,
    menu_type: toMenuType(row.menu_type),
    category: row.category,
    image_url: row.image_url,
    created_at: row.created_at ? new Date(row.created_at).toISOString() : null,
  }));

  return (
    <MenuCatalog
      initialMenus={initialMenus}
      pattyBadges={pattyBadges}
      salesCountByMenuId={salesCountByMenuId}
    />
  );
}
