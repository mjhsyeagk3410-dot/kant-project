import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import type { Menu } from "@/types/menu";
import MenuDetail from "@/components/menu/MenuDetail";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function MenuDetailPage({ params }: PageProps) {
  const { id } = await params;
  const menuId = Number(id);

  if (!Number.isInteger(menuId) || menuId <= 0) {
    notFound();
  }

  const { rows } = await pool.query<Menu>(
    `SELECT id, name, price, category, menu_type, image_url, description
     FROM public.menus
     WHERE id = $1
     LIMIT 1`,
    [menuId],
  );

  const menu = rows[0];
  if (!menu) {
    notFound();
  }

  const isLoggedIn = true;

  return (
    <main className="mx-auto w-full max-w-7xl bg-white px-4 py-8">
      <MenuDetail menu={menu} isLoggedIn={isLoggedIn} />
    </main>
  );
}
