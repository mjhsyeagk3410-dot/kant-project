import "server-only";
import { pool } from "@/lib/db";

export type OrderSummary = {
  orderNo: string;
  paidAt: Date;
  orderName: string;
  totalAmount: number;
  status: string;
};

// 주문 목록: orders.user_id 로 내 주문만 조회
export async function getMyOrders(userId: string): Promise<OrderSummary[]> {
  const { rows } = await pool.query<OrderSummary>(
    `SELECT o.id::text      AS "orderNo",
            o.created_at    AS "paidAt",
            -- 첫 메뉴 이름 + 나머지 개수 → "한우불고기버거 외 1건"
            first_item.menu_name
              || CASE WHEN item_count.cnt > 1
                      THEN ' 외 ' || (item_count.cnt - 1) || '건'
                      ELSE '' END AS "orderName",
            o.total_amount  AS "totalAmount",
            o.status
       FROM orders o
       CROSS JOIN LATERAL (
         SELECT menu_name FROM order_items
          WHERE order_id = o.id
          ORDER BY id
          LIMIT 1
       ) first_item
       CROSS JOIN LATERAL (
         SELECT count(*)::int AS cnt FROM order_items
          WHERE order_id = o.id
       ) item_count
      WHERE o.user_id = $1
      ORDER BY o.created_at DESC`,
    [userId],
  );
  return rows;
}

export type OrderLine = {
  itemNo: number;
  rowType: "메뉴" | "옵션";
  menuType: string;
  name: string;
  price: number;
  quantity: number;
  amount: number;
};

export type OrderDetail = OrderSummary & {
  memberName: string | null;
  phone: string | null;
  address: string | null;
  lines: OrderLine[];
};

// order_items.options 에 저장된 JSON 한 칸의 모양
type SavedOption = { name: string; count: number; price: number };

// 주문 상세: 주문 번호 + user_id 둘 다 맞아야 조회 (남의 주문 차단)
export async function getMyOrderDetail(
  userId: string,
  orderNo: string,
): Promise<OrderDetail | null> {
  // 1. 주문 1건
  const { rows: orderRows } = await pool.query(
    `SELECT id::text        AS "orderNo",
            created_at      AS "paidAt",
            total_amount    AS "totalAmount",
            status,
            receiver_name   AS "memberName",
            receiver_phone  AS phone,
            address
       FROM orders
      WHERE id = $1 AND user_id = $2`,
    [orderNo, userId],
  );
  const order = orderRows[0];
  if (!order) return null;

  // 2. 주문한 메뉴들
  const { rows: items } = await pool.query<{
    id: string;
    menu_name: string;
    unit_price: number;
    quantity: number;
    subtotal: number;
    options: SavedOption[];
  }>(
    `SELECT id::text AS id, menu_name, unit_price, quantity, subtotal, options
       FROM order_items
      WHERE order_id = $1
      ORDER BY id`,
    [orderNo],
  );

  // 3. 상세 페이지가 쓰는 lines 모양으로 펼치기
  //    메뉴 1줄 + 그 메뉴의 옵션 n줄, 같은 itemNo 로 묶음
  const lines: OrderLine[] = items.flatMap((item) => {
    const itemNo = Number(item.id);
    const menuLine: OrderLine = {
      itemNo,
      rowType: "메뉴",
      menuType: "메뉴",
      name: item.menu_name,
      price: item.unit_price,
      quantity: item.quantity,
      amount: item.subtotal, // subtotal 에 옵션 금액까지 이미 포함됨
    };
    const optionLines: OrderLine[] = (item.options ?? []).map((opt) => ({
      itemNo,
      rowType: "옵션",
      menuType: "옵션",
      name: opt.count > 1 ? `${opt.name} x${opt.count}` : opt.name,
      price: opt.price,
      quantity: opt.count,
      amount: 0, // 0 으로 둬야 페이지에서 합계 낼 때 두 번 더해지지 않음
    }));
    return [menuLine, ...optionLines];
  });

  const orderName =
    items.length === 0
      ? ""
      : items.length === 1
        ? items[0].menu_name
        : `${items[0].menu_name} 외 ${items.length - 1}건`;

  return { ...order, orderName, lines };
}
