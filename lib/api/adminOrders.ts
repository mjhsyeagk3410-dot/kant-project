import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import { ORDER_STATUSES, PAGE_SIZE } from "@/constants/admin";

// 주문 목록 한 줄
export type AdminOrder = {
  id: number;
  orderedAt: Date;
  memberName: string;
  summary: string; // 주문 메뉴 요약 (예 : "리아 불고기 외 2개")
  totalPrice: number;
  status: string;
};

// 주문 목록 조건 ("" = 조건 없음)
export type OrderFilter = {
  status: string;
  q: string; // 주문번호 또는 회원 이름
  from: string; // 시작일 (예 : "2026-12-01")
  to: string; // 종료일
  page: number;
  memberId?: number; // 회원 상세에서 그 회원의 주문만 볼 때
};

export type OrderList = {
  orders: AdminOrder[];
  counts: Record<string, number>; // 상태별 건수 (예 : { 결제완료: 9, 배송중: 5 })
  allCount: number; // 전체 건수
  total: number; // 지금 고른 상태의 건수
  page: number;
  totalPages: number;
};

// 상태를 뺀 나머지 조건 (탭 옆 숫자를 셀 때도 같이 씀)
// strpos(글자, 찾을 글자) : 찾은 위치를 돌려줌, 없으면 0
const ORDER_WHERE = `
  FROM public.orders o
  LEFT JOIN public.users u ON u.id = o.user_id
 WHERE ($1::text = ''
        OR o.id::text = ltrim($1::text, '#')
        OR strpos(lower(COALESCE(u.name, '')), lower($1::text)) > 0)
   AND ($2::text = '' OR (o.created_at AT TIME ZONE 'Asia/Seoul')::date >= NULLIF($2::text, '')::date)
   AND ($3::text = '' OR (o.created_at AT TIME ZONE 'Asia/Seoul')::date <= NULLIF($3::text, '')::date)
   AND ($4::bigint IS NULL OR o.user_id = $4::bigint)`;

// 주문 목록 조회
export async function getOrders(filter: OrderFilter): Promise<OrderList> {
  await connection();
  const params = [filter.q, filter.from, filter.to, filter.memberId ?? null];

  // 1. 상태별 건수
  const countResult = await pool.query<{ status: string; count: number }>(
    `SELECT o.status, COUNT(*)::int AS count ${ORDER_WHERE} GROUP BY o.status`,
    params,
  );
  const counts: Record<string, number> = {};
  for (const row of countResult.rows) counts[row.status] = row.count;
  const allCount = countResult.rows.reduce((sum, row) => sum + row.count, 0);

  // 2. 페이지 계산 (마지막 페이지보다 큰 번호가 오면 마지막 페이지로)
  const status = ORDER_STATUSES.includes(filter.status) ? filter.status : "";
  const total = status ? (counts[status] ?? 0) : allCount;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filter.page, totalPages);

  // 3. 그 페이지의 주문 10건 (최신이 맨 위)
  const { rows } = await pool.query<AdminOrder>(
    `SELECT o.id::int                        AS id,
            o.created_at                     AS "orderedAt",
            COALESCE(u.name, u.user_id, '-') AS "memberName",
            COALESCE(
              (SELECT (array_agg(oi.menu_name ORDER BY oi.id))[1]
                      || CASE WHEN COUNT(*) > 1
                              THEN ' 외 ' || (COUNT(*) - 1) || '개'
                              ELSE '' END
                 FROM public.order_items oi
                WHERE oi.order_id = o.id), '-') AS summary,
            o.total_amount                   AS "totalPrice",
            o.status
       ${ORDER_WHERE}
        AND ($5::text = '' OR o.status = $5::text)
      ORDER BY o.created_at DESC, o.id DESC
      LIMIT ${PAGE_SIZE} OFFSET $6`,
    [...params, status, (page - 1) * PAGE_SIZE],
  );

  return { orders: rows, counts, allCount, total, page, totalPages };
}

// 주문한 메뉴 한 줄
export type AdminOrderItem = {
  id: number;
  menuName: string;
  options: { name: string; count: number; price: number }[];
  quantity: number;
  subtotal: number;
};

// 상태 변경 이력 한 줄
export type OrderHistory = {
  id: number;
  fromStatus: string;
  toStatus: string;
  adminName: string; // 바꾼 관리자 이름
  changedAt: Date;
};

export type AdminOrderDetail = {
  id: number;
  orderedAt: Date;
  status: string;
  totalPrice: number;
  totalQuantity: number;
  memberId: number | null;
  memberName: string | null;
  memberUserId: string | null; // 로그인 아이디
  isMember: boolean; // 회원 상세로 갈 수 있는지 (관리자 계정 주문이면 false)
  receiverName: string | null;
  receiverPhone: string | null;
  address: string | null;
  items: AdminOrderItem[];
  history: OrderHistory[]; // 최신이 맨 앞
};

// 주문 1건 상세 조회 (없으면 null)
export async function getOrderDetail(
  orderId: number,
): Promise<AdminOrderDetail | null> {
  await connection();

  const orderResult = await pool.query<
    Omit<AdminOrderDetail, "items" | "history">
  >(
    `SELECT o.id::int         AS id,
            o.created_at      AS "orderedAt",
            o.status,
            o.total_amount    AS "totalPrice",
            o.total_quantity  AS "totalQuantity",
            u.id::int         AS "memberId",
            u.name            AS "memberName",
            u.user_id         AS "memberUserId",
            (u.id IS NOT NULL AND COALESCE(u.role, 'user') <> 'admin') AS "isMember",
            o.receiver_name   AS "receiverName",
            o.receiver_phone  AS "receiverPhone",
            o.address
       FROM public.orders o
       LEFT JOIN public.users u ON u.id = o.user_id
      WHERE o.id = $1`,
    [orderId],
  );
  const order = orderResult.rows[0];
  if (!order) return null;

  const itemResult = await pool.query<AdminOrderItem>(
    `SELECT id::int                        AS id,
            COALESCE(menu_name, '-')       AS "menuName",
            COALESCE(options, '[]'::jsonb) AS options,
            quantity,
            subtotal
       FROM public.order_items
      WHERE order_id = $1
      ORDER BY id`,
    [orderId],
  );

  const historyResult = await pool.query<OrderHistory>(
    `SELECT id::int     AS id,
            from_status AS "fromStatus",
            to_status   AS "toStatus",
            admin_name  AS "adminName",
            created_at  AS "changedAt"
       FROM public.order_status_history
      WHERE order_id = $1
      ORDER BY id DESC`,
    [orderId],
  );

  return { ...order, items: itemResult.rows, history: historyResult.rows };
}

// 주문 상태 바꾸기 + 이력 남기기
// 화면에서 본 상태(from)와 DB 의 지금 상태가 다르면 바꾸지 않고 false
export async function updateOrderStatus(
  orderId: number,
  from: string,
  to: string,
  adminId: string,
): Promise<boolean> {
  // 두 테이블을 같이 바꿔야 해서 연결 하나를 빌려 트랜잭션으로 묶음
  // (중간에 실패하면 rollback 으로 둘 다 없던 일이 됨)
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rowCount } = await client.query(
      "UPDATE public.orders SET status = $3 WHERE id = $1 AND status = $2",
      [orderId, from, to],
    );
    if (rowCount !== 1) {
      await client.query("ROLLBACK");
      return false;
    }

    await client.query(
      `INSERT INTO public.order_status_history
              (order_id, from_status, to_status, admin_id, admin_name)
       SELECT $1, $2, $3, id, COALESCE(name, user_id)
         FROM public.users
        WHERE id = $4`,
      [orderId, from, to, adminId],
    );

    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release(); // 빌린 연결 돌려주기
  }
}
