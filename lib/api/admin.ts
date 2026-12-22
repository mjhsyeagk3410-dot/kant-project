import { connection } from "next/server";
import { pool } from "@/lib/db";
import dayjs, { SEOUL } from "@/lib/dayjs";
import type {
  DailyStat,
  ItemStat,
  MenuTypeStats,
  PattyStat,
  RecentOrder,
} from "@/lib/types";

// 상품 수
export async function getProductCount(): Promise<number> {
  await connection();

  const result = await pool.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM public.menus WHERE menu_type IN ('burger', 'side', 'drink')",
  );

  return result.rows[0].count;
}

// 회원 수
export async function getMemberCount(): Promise<number> {
  await connection();
  const result = await pool.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM public.users",
  );
  return result.rows[0].count;
}

// 오늘 주문 수 : 한국 날짜 기준, 취소건 제외
export async function getTodayOrderCount(): Promise<number> {
  await connection();
  const result = await pool.query<{ count: number }>(
    `SELECT COUNT(DISTINCT order_no)::int AS count
    FROM public.payment
    WHERE status <> '취소'
    AND (paid_at AT TIME ZONE 'Asia/Seoul')::date = (now() AT TIME ZONE 'Asia/Seoul')::date`,
  );
  return result.rows[0].count;
}

// 매출 합계:
export async function getTotalSales(): Promise<number> {
  await connection();
  const result = await pool.query<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0)::int AS total
    FROM public.payment
    WHERE status <> '취소'`,
  );
  return result.rows[0].total;
}

// 최근 days 일의 일별 주문 수·매출 (서울 날짜 기준, 취소 제외)
export async function getDailyStats(days: number): Promise<DailyStat[]> {
  await connection();

  // 1. DB : 서울 기준 날짜로 묶어서 주문 수·매출 계산 (주문이 있는 날만 나옴)
  const result = await pool.query<{
    day: string;
    orders: number;
    sales: number;
  }>(
    `SELECT to_char((paid_at AT TIME ZONE 'Asia/Seoul')::date, 'YYYY-MM-DD') AS day,
            COUNT(DISTINCT order_no)::int AS orders,
            COALESCE(SUM(amount), 0)::int AS sales
       FROM public.payment
      WHERE status <> '취소'
        AND (paid_at AT TIME ZONE 'Asia/Seoul')::date >= (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1)
      GROUP BY day
      ORDER BY day`,
    [days],
  );

  // 2. dayjs : 날짜 days 개를 만들고, 그날 값이 있으면 넣고 없으면 0
  const stats: DailyStat[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = dayjs().tz(SEOUL).subtract(i, "day"); // 서울 기준 i 일 전
    const key = day.format("YYYY-MM-DD"); // DB 의 day 와 비교할 글자
    const found = result.rows.find((row) => row.day === key); // 그날 주문이 있는지

    stats.push({
      date: day.format("M/D"),
      orders: found ? found.orders : 0,
      sales: found ? found.sales : 0,
    });
  }

  return stats;
}

const PATTIES = ["소고기", "닭고기", "쉬림프", "콩고기"];

// 최근 days 일 동안 팔린 버거 수를 패티(category)별로 (서울 날짜 기준, 취소 제외)
export async function getPattyStats(days: number): Promise<PattyStat[]> {
  await connection();

  const result = await pool.query<{ patty: string; count: number }>(
    `SELECT category AS patty,
            COALESCE(SUM(quantity), 0)::int AS count
       FROM public.payment
      WHERE status <> '취소'
        AND menu_type = 'burger'
        AND (paid_at AT TIME ZONE 'Asia/Seoul')::date >= (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1)
      GROUP BY category`,
    [days],
  );

  // 패티 4가지를 순서대로 돌면서, DB 결과에 있으면 그 값, 없으면 0
  return PATTIES.map((patty) => {
    const found = result.rows.find((row) => row.patty === patty);
    return { patty, count: found ? found.count : 0 };
  });
}

// 최근 days 일 동안 빵·음료·사이드·토핑 메뉴별 판매 수 (서울 날짜 기준, 취소 제외)
export async function getMenuTypeStats(days: number): Promise<MenuTypeStats> {
  await connection();

  // 1. 메뉴 목록 : 4종류 메뉴 전부 (안 팔린 메뉴도 차트에 나오게)
  const menus = await pool.query<{ menu_type: string; name: string }>(
    `SELECT menu_type, name
       FROM public.menus
      WHERE menu_type IN ('bread', 'drink', 'side', 'topping')
      ORDER BY id`,
  );

  // 2. 판매 수 : 기간 안에 팔린 것만 종류·이름별 수량 합계
  const sales = await pool.query<{
    menu_type: string;
    name: string;
    count: number;
  }>(
    `SELECT menu_type, name, COALESCE(SUM(quantity), 0)::int AS count
       FROM public.payment
      WHERE status <> '취소'
        AND menu_type IN ('bread', 'drink', 'side', 'topping')
        AND (paid_at AT TIME ZONE 'Asia/Seoul')::date >= (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1)
      GROUP BY menu_type, name`,
    [days],
  );

  // 종류 하나(예 : "bread")의 메뉴들을 { name, count } 배열로 만들기
  function pick(menuType: string): ItemStat[] {
    return menus.rows
      .filter((menu) => menu.menu_type === menuType)
      .map((menu) => {
        const found = sales.rows.find(
          (row) => row.menu_type === menuType && row.name === menu.name,
        );
        return { name: menu.name, count: found ? found.count : 0 };
      });
  }

  return {
    bread: pick("bread"),
    drink: pick("drink"),
    side: pick("side"),
    topping: pick("topping"),
  };
}

// 최근 days 일 동안 많이 팔린 상품(버거·사이드·음료) 5개 (서울 날짜 기준, 취소 제외)
export async function getTopProducts(days: number): Promise<ItemStat[]> {
  await connection();

  const result = await pool.query<ItemStat>(
    `SELECT name, COALESCE(SUM(quantity), 0)::int AS count
       FROM public.payment
      WHERE status <> '취소'
        AND menu_type IN ('burger', 'side', 'drink')
        AND (paid_at AT TIME ZONE 'Asia/Seoul')::date >= (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1)
      GROUP BY name
      ORDER BY count DESC, name
      LIMIT 5`,
    [days],
  );

  return result.rows;
}

// 가장 최근 주문 5건 (취소 포함, 기간과 상관없음)
export async function getRecentOrders(): Promise<RecentOrder[]> {
  await connection();

  const result = await pool.query<RecentOrder>(
    `SELECT DISTINCT
            order_no::int     AS id,
            member_name       AS "memberName",
            order_name        AS summary,
            total_amount::int AS "totalPrice",
            status,
            paid_at           AS "orderedAt"
       FROM public.payment
      ORDER BY "orderedAt" DESC
      LIMIT 5`,
  );

  return result.rows;
}
