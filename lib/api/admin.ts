import { connection } from "next/server";
import { pool } from "@/lib/db";
import dayjs from "@/lib/dayjs";
import type {
  DailyStat,
  DateRange,
  ItemStat,
  MenuTypeStats,
  PattyStat,
  RecentOrder,
} from "@/lib/types";

// ───────────── 요약 카드 ─────────────

// 상품 수 : 버거·사이드·음료 종류별 개수 (숨김·삭제 상품 제외)
export async function getProductCounts(): Promise<{
  burger: number;
  side: number;
  drink: number;
}> {
  await connection();
  const result = await pool.query<{
    burger: number;
    side: number;
    drink: number;
  }>(
    `SELECT COUNT(*) FILTER (WHERE menu_type = 'burger')::int AS burger,
            COUNT(*) FILTER (WHERE menu_type = 'side')::int   AS side,
            COUNT(*) FILTER (WHERE menu_type = 'drink')::int  AS drink
       FROM public.menus
      WHERE status NOT IN ('hidden', 'deleted')`,
  );
  return result.rows[0];
}

// 회원 수 : 관리자 계정, 탈퇴한 회원 제외 (비활성 회원은 포함)
export async function getMemberCount(): Promise<number> {
  await connection();
  const result = await pool.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
       FROM public.users
      WHERE COALESCE(role, 'user') <> 'admin'
        AND COALESCE(status, '활성') <> '탈퇴'`,
  );
  return result.rows[0].count;
}

// 오늘 가입한 회원 수 = 어제보다 늘어난 회원 수 (서울 날짜 기준, 관리자·탈퇴 제외)
export async function getNewMemberCount(): Promise<number> {
  await connection();
  const result = await pool.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
       FROM public.users
      WHERE COALESCE(role, 'user') <> 'admin'
        AND COALESCE(status, '활성') <> '탈퇴'
        AND (created_at::timestamptz AT TIME ZONE 'Asia/Seoul')::date = (now() AT TIME ZONE 'Asia/Seoul')::date`,
  );
  return result.rows[0].count;
}

// 오늘 주문 수 : 서울 날짜 기준, 취소 제외 (orders 는 주문 1건 = 1줄)
export async function getTodayOrderCount(): Promise<number> {
  await connection();
  const result = await pool.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
       FROM public.orders
      WHERE status <> '취소'
        AND (created_at AT TIME ZONE 'Asia/Seoul')::date = (now() AT TIME ZONE 'Asia/Seoul')::date`,
  );
  return result.rows[0].count;
}

// 매출 합계 : 전체 기간, 취소 제외
export async function getTotalSales(): Promise<number> {
  await connection();
  const result = await pool.query<{ total: number }>(
    `SELECT COALESCE(SUM(total_amount), 0)::int AS total
       FROM public.orders
      WHERE status <> '취소'`,
  );
  return result.rows[0].total;
}

// ───────────── 일별 차트 ─────────────

// 기간(from ~ to)의 일별 주문 수·매출 (서울 날짜 기준, 취소 제외)
export async function getDailyStats({
  from,
  to,
}: DateRange): Promise<DailyStat[]> {
  await connection();

  // 1. DB : 서울 날짜별로 묶어서 주문 수·매출 계산 (주문이 있는 날만 나옴)
  const result = await pool.query<{
    day: string;
    orders: number;
    sales: number;
  }>(
    `SELECT to_char((created_at AT TIME ZONE 'Asia/Seoul')::date, 'YYYY-MM-DD') AS day,
            COUNT(*)::int AS orders,
            COALESCE(SUM(total_amount), 0)::int AS sales
       FROM public.orders
      WHERE status <> '취소'
        AND (created_at AT TIME ZONE 'Asia/Seoul')::date BETWEEN $1::date AND $2::date
      GROUP BY day
      ORDER BY day`,
    [from, to],
  );

  // 2. dayjs : from ~ to 날짜를 하루씩 만들고, 그날 값이 있으면 넣고 없으면 0
  const stats: DailyStat[] = [];
  const last = dayjs(to);
  for (
    let day = dayjs(from);
    !day.isAfter(last, "day");
    day = day.add(1, "day")
  ) {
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

// ───────────── 판매 수량 (아래 차트 3개가 함께 씀) ─────────────

// 주문한 메뉴 1줄
type SoldItem = {
  menuType: string | null; // 메뉴 종류 (예 : "burger")
  category: string | null; // 버거의 기본 패티 (예 : "소고기")
  name: string; // 메뉴 이름 (주문 당시 이름)
  quantity: number; // 주문 수량
  options: { name: string; count: number }[]; // 고른 옵션 (count = 버거 1개당 개수)
};

// 장바구니의 옵션 이름 → menus 테이블의 이름
const OPTION_TO_MENU: Record<string, string> = {
  치킨: "닭고기",
  "제로 콜라": "콜라(제로)",
  "제로 사이다": "사이다(제로)",
};

const BREAD_PREFIX = "빵 변경("; // 빵 옵션은 "빵 변경(라이스)" 처럼 저장됨

// 옵션 이름을 menus 이름으로 바꾸기 ("빵 변경(라이스)" → "라이스", "치킨" → "닭고기")
function toMenuName(optionName: string): string {
  if (optionName.startsWith(BREAD_PREFIX)) {
    return optionName.slice(BREAD_PREFIX.length, -1);
  }
  return OPTION_TO_MENU[optionName] ?? optionName;
}

// 기간(from ~ to) 동안 주문한 메뉴 전부 (서울 날짜 기준, 취소 제외)
async function getSoldItems({ from, to }: DateRange): Promise<SoldItem[]> {
  const result = await pool.query<SoldItem>(
    `SELECT m.menu_type                       AS "menuType",
            m.category,
            oi.menu_name                      AS name,
            oi.quantity,
            COALESCE(oi.options, '[]'::jsonb) AS options
       FROM public.orders o
       JOIN public.order_items oi ON oi.order_id = o.id
       LEFT JOIN public.menus m ON m.id = oi.menu_id
      WHERE o.status <> '취소'
        AND (o.created_at AT TIME ZONE 'Asia/Seoul')::date BETWEEN $1::date AND $2::date`,
    [from, to],
  );
  return result.rows;
}

// 이름별 판매 수 세기 : { "리아 불고기" → 3, "콜라" → 2, … }
function countByName(items: SoldItem[]): Map<string, number> {
  const counts = new Map<string, number>();
  const add = (name: string, count: number) =>
    counts.set(name, (counts.get(name) ?? 0) + count);

  for (const item of items) {
    add(item.name, item.quantity); // 메뉴

    for (const option of item.options) {
      add(toMenuName(option.name), option.count * item.quantity); // 옵션
    }

    // 빵을 안 바꾼 버거는 옵션에 빵이 없음 → 기본 빵으로 세기
    const isBreadChanged = item.options.some((option) =>
      option.name.startsWith(BREAD_PREFIX),
    );
    if (item.menuType === "burger" && !isBreadChanged) {
      add("기본", item.quantity);
    }
  }

  return counts;
}

const PATTIES = ["소고기", "닭고기", "쉬림프", "콩고기"];

// 패티별 판매 수 : 버거의 기본 패티 + 추가로 고른 패티
export async function getPattyStats(range: DateRange): Promise<PattyStat[]> {
  await connection();
  const items = await getSoldItems(range);
  const counts = countByName(items); // 추가 패티 수는 여기 들어 있음

  return PATTIES.map((patty) => {
    const base = items
      .filter((item) => item.menuType === "burger" && item.category === patty)
      .reduce((sum, item) => sum + item.quantity, 0);
    return { patty, count: base + (counts.get(patty) ?? 0) };
  });
}

// 빵·음료·사이드·토핑 메뉴별 판매 수
export async function getMenuTypeStats(
  range: DateRange,
): Promise<MenuTypeStats> {
  await connection();

  // 메뉴 목록 : 같은 이름은 하나로 묶음 (삭제했다가 다시 등록한 경우)
  // bool_and(조건) : 그 이름이 전부 삭제한 메뉴일 때만 true
  const menus = await pool.query<{
    menu_type: string;
    name: string;
    deleted: boolean;
  }>(
    `SELECT menu_type, name, bool_and(status = 'deleted') AS deleted
       FROM public.menus
      WHERE menu_type IN ('bread', 'drink', 'side', 'topping')
      GROUP BY menu_type, name
      ORDER BY MIN(id)`,
  );
  const counts = countByName(await getSoldItems(range));

  // 종류 하나(예 : "bread")의 메뉴들을 { name, count } 배열로 만들기
  // 지금 있는 메뉴는 0개여도 나오고, 삭제한 메뉴는 팔린 기록이 있을 때만 나옴
  const pick = (menuType: string): ItemStat[] =>
    menus.rows
      .filter((menu) => menu.menu_type === menuType)
      .map((menu) => ({
        name: menu.name,
        count: counts.get(menu.name) ?? 0,
        deleted: menu.deleted,
      }))
      .filter((menu) => !menu.deleted || menu.count > 0)
      .map(({ name, count }) => ({ name, count }));

  return {
    bread: pick("bread"),
    drink: pick("drink"),
    side: pick("side"),
    topping: pick("topping"),
  };
}

// 많이 팔린 상품(버거·사이드·음료) 5개
export async function getTopProducts(range: DateRange): Promise<ItemStat[]> {
  await connection();
  const items = await getSoldItems(range);

  // 순위에 넣을 이름 : 주문한 버거 + 사이드·음료 메뉴
  const menus = await pool.query<{ name: string }>(
    "SELECT name FROM public.menus WHERE menu_type IN ('side', 'drink')",
  );
  const names = new Set([
    ...items
      .filter((item) => item.menuType === "burger")
      .map((item) => item.name),
    ...menus.rows.map((menu) => menu.name),
  ]);

  return [...countByName(items)]
    .map(([name, count]) => ({ name, count }))
    .filter((item) => names.has(item.name))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko"))
    .slice(0, 5);
}

// ───────────── 최근 주문 ─────────────

// 가장 최근 주문 5건 (취소 포함, 기간과 상관없음)
export async function getRecentOrders(): Promise<RecentOrder[]> {
  await connection();

  const result = await pool.query<
    Omit<RecentOrder, "summary"> & {
      firstMenu: string | null; // 첫 번째 메뉴 이름
      menuCount: number; // 주문한 메뉴가 몇 줄인지
    }
  >(
    `SELECT o.id::int                        AS id,
            COALESCE(u.name, u.user_id, '-') AS "memberName",
            o.total_amount                   AS "totalPrice",
            o.status,
            o.created_at                     AS "orderedAt",
            (SELECT oi.menu_name
               FROM public.order_items oi
              WHERE oi.order_id = o.id
              ORDER BY oi.id
              LIMIT 1)                       AS "firstMenu",
            (SELECT COUNT(*)::int
               FROM public.order_items oi
              WHERE oi.order_id = o.id)      AS "menuCount"
       FROM public.orders o
       LEFT JOIN public.users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
      LIMIT 5`,
  );

  // 주문 이름 만들기 : "리아 불고기 외 2개"
  return result.rows.map(({ firstMenu, menuCount, ...order }) => ({
    ...order,
    summary:
      menuCount > 1 ? `${firstMenu} 외 ${menuCount - 1}개` : (firstMenu ?? "-"),
  }));
}
