import "server-only";
import { pool } from "@/lib/db";

export type OrderSummary = {
  orderNo: string;
  paidAt: Date;
  orderName: string;
  totalAmount: number;
  status: string;
};

export async function getMyOrders(memberId: string): Promise<OrderSummary[]> {
  const { rows } = await pool.query<OrderSummary>(
    `SELECT order_no:: text     AS "orderNo",
                paid_at             AS  "paidAt",
                order_name          AS  "orderName",
                total_amount::int             AS  "totalAmount",
                status
                FROM public.payment
                WHERE member_id = $1
                GROUP BY order_no, paid_at, order_name, total_amount, status
                ORDER BY paid_at DESC`,
    [memberId],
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

export async function getMyOrderDetail(
  memberId: string,
  orderNo: string,
): Promise<OrderDetail | null> {
  const { rows } = await pool.query(
    `SELECT order_no::text      as  "orderNo",
    paid_at      as  "paidAt",
    order_name      as  "orderName",
    total_amount::int      as  "totalAmount",
    status,
    member_name      as  "memberName",
    phone,
    address,
    item_no::int      as  "itemNo",
    row_type      as  "rowType",
    menu_type      as  "menuType",
    name,
    price::int      as  price,
    quantity::int      as  quantity,
    amount::int      as  amount
    FROM public.payment
    WHERE order_no = $1 AND member_id = $2
    ORDER BY item_no, (row_type = '메뉴') DESC, id
    `,
    [orderNo, memberId],
  );
  if (rows.length === 0) return null;

  const first = rows[0];
  return {
    orderNo: first.orderNo,
    paidAt: first.paidAt,
    orderName: first.orderName,
    totalAmount: first.totalAmount,
    status: first.status,
    memberName: first.memberName,
    phone: first.phone,
    address: first.address,
    lines: rows.map((r) => ({
      itemNo: r.itemNo,
      rowType: r.rowType,
      menuType: r.menuType,
      name: r.name,
      price: r.price,
      quantity: r.quantity,
      amount: r.amount,
    })),
  };
}
