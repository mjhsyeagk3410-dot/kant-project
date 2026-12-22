import { Suspense } from "react";
import MenuCatalog from "@/components/menu/MenuCatalog";
import { pool } from "@/lib/db";
import type { Menu, Menucategory } from "@/types/menu";

type MenuRow = {
  id: number;
  name: string;
  price: number;
  menu_type: string | null;
  category: Menucategory;
  image_url: string | null;
};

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

  const initialMenus: Menu[] = result.rows.map((row) => ({
    ...row,
    description: "",
    badge: null,
  }));

  return <MenuCatalog initialMenus={initialMenus} />;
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
