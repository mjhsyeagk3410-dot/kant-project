"use server";

import { pool } from "@/lib/db";
import { getOptionMenus } from "@/lib/api/optionMenus";

// 장바구니에 담긴 메뉴·옵션의 최신 가격을 DB에서 가져오기
// (담은 뒤에 관리자가 가격을 바꿔도 장바구니에 현재 가격이 보이도록)
export async function getLatestPrices(menuIds: number[]) {
  const ids = [...new Set(menuIds.map(Number))].filter(Number.isInteger);

  const [menus, options] = await Promise.all([
    pool.query<{ id: number; price: number }>(
      "SELECT id, price FROM public.menus WHERE id = ANY($1::int[])",
      [ids],
    ),
    getOptionMenus(),
  ]);

  const menuPrices: Record<number, number> = {};
  for (const row of menus.rows) {
    menuPrices[Number(row.id)] = Number(row.price);
  }

  return { menuPrices, options };
}
