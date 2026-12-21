import { connection } from "next/server";
import { pool } from "@/lib/db";

// 상품 수
export async function getProductCount(): Promise<number> {
  await connection();

  const result = await pool.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM public.menus WHERE menu_type IN ('burger', 'side', 'drink')",
  );

  return result.rows[0].count;
}
