import "server-only";
import { pool } from "@/lib/db";
import {
  OPTION_MENU_TYPES,
  type OptionMenu,
} from "@/app/(shop)/cart/cartOptions";

// 판매 중인 옵션 메뉴(빵·패티·토핑·음료·사이드)와 DB 가격
export async function getOptionMenus(): Promise<OptionMenu[]> {
  const { rows } = await pool.query<{
    id: number;
    name: string;
    price: number;
    menu_type: string;
  }>(
    `SELECT id, name, price, menu_type
       FROM public.menus
      WHERE menu_type = ANY($1::text[])
        AND status = 'on_sale'
      ORDER BY id`,
    [[...OPTION_MENU_TYPES]],
  );

  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    price: Number(row.price),
    menuType: row.menu_type,
  }));
}
