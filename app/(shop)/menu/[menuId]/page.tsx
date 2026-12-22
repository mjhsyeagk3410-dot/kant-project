import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import type { Menu } from "@/types/menu";
import MenuDetail from "@/components/menu/MenuDetail";
import { getSession } from "@/lib/session";

type PageProps = {
  params: Promise<{ menuId: string }>;
};

async function getIsLoggedIn(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionCookie =
    cookieStore.get("session")?.value ??
    cookieStore.get("auth_token")?.value ??
    null;

  return Boolean(sessionCookie);
}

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

  // TODO: 팀 인증(세션/쿠키/Supabase Auth) 확정 시 실제 검증 로직으로 교체
  const isLoggedIn = (await getSession()) !== null;

  return <MenuDetail menu={menu} isLoggedIn={isLoggedIn} />;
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
