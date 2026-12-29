"use server";

import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import type { CartItem, CartOption } from "@/app/(shop)/cart/types";
import {
  BREAD_PREFIX,
  findOptionMenu,
  toBreadOptionName,
} from "@/app/(shop)/cart/cartOptions";
import { getOptionMenus } from "@/lib/api/optionMenus";

// 배달 정보
type DeliveryInfo = { name: string; phone: string; address: string };

const fail = (error: string) => ({ ok: false as const, error });

export async function createOrder(cart: CartItem[], delivery: DeliveryInfo) {
  // ── 1. 입력 확인 ──
  if (cart.length === 0) return fail("장바구니가 비어 있어요.");
  if (
    !delivery.name.trim() ||
    !delivery.address.trim() ||
    !/^\d{3}-\d{3,4}-\d{4}$/.test(delivery.phone) // 010-1234-5678 형식인지
  ) {
    return fail("배달 정보를 확인해 주세요.");
  }

  // ── 2. 주문한 회원 번호 (비회원이면 null) ──
  const session = await getSession();
  const userId = session?.userId ?? null;

  // ── 3. 메뉴 가격을 DB(menus)에서 다시 가져오기 ──
  const menuIds = [...new Set(cart.map((item) => item.menu.id))];
  const { rows: menus } = await pool.query(
    "select id, price from menus where id = any($1)",
    [menuIds],
  );
  const menuPrice = new Map(menus.map((m) => [Number(m.id), Number(m.price)]));

  // 옵션 가격도 DB(menus)에서 가져오기
  const optionMenus = await getOptionMenus();

  // ── 4. 줄마다 금액 다시 계산 ──
  const items = [];
  for (const item of cart) {
    const base = menuPrice.get(Number(item.menu.id));
    if (base === undefined) {
      return fail(`주문할 수 없는 메뉴가 있어요: ${item.menu.name}`);
    }
    // 변경 후
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 999
    ) {
      return fail("수량을 확인해 주세요. (메뉴당 최대 999개)");
    }

    let optionTotal = 0;
    const options: CartOption[] = [];
    for (const option of item.options) {
      const optionMenu = findOptionMenu(option, optionMenus);
      if (!optionMenu || !Number.isInteger(option.count) || option.count < 1) {
        return fail("옵션 정보를 확인해 주세요.");
      }
      optionTotal += optionMenu.price * option.count;
      // 이름·가격은 DB 값으로 저장
      options.push({
        menuId: optionMenu.id,
        name: option.name.startsWith(BREAD_PREFIX)
          ? toBreadOptionName(optionMenu.name)
          : optionMenu.name,
        price: optionMenu.price,
        count: option.count,
      });
    }

    const unitPrice = base + optionTotal;
    items.push({
      ...item,
      options,
      unitPrice,
      subtotal: unitPrice * item.quantity,
    });
  }
  const totalAmount = items.reduce((sum, i) => sum + i.subtotal, 0);
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);

  // ── 5. 저장: 주문 + 주문 메뉴를 한 묶음으로 ──
  const client = await pool.connect();
  try {
    await client.query("begin");

    // 5-1. orders에 주문 1줄 저장 → 새 주문 번호(id) 돌려받기
    const { rows } = await client.query(
      `insert into orders
         (user_id, total_amount, total_quantity, receiver_name, receiver_phone, address)
       values ($1, $2, $3, $4, $5, $6)
       returning id`,
      [
        userId,
        totalAmount,
        totalQuantity,
        delivery.name.trim(),
        delivery.phone,
        delivery.address.trim(),
      ],
    );
    const orderId = rows[0].id;

    // 5-2. order_items에 메뉴마다 1줄씩 저장 (위 주문 번호로 연결)
    for (const item of items) {
      await client.query(
        `insert into order_items
           (order_id, menu_id, menu_name, unit_price, options, quantity, subtotal)
         values ($1, $2, $3, $4, $5, $6, $7)`,
        [
          orderId,
          item.menu.id,
          item.menu.name,
          item.unitPrice,
          JSON.stringify(item.options),
          item.quantity,
          item.subtotal,
        ],
      );
    }

    await client.query("commit");
    return { ok: true as const, orderId: String(orderId) };
  } catch (error) {
    await client.query("rollback");
    console.error("주문 저장 실패:", error);
    return fail("주문을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
  } finally {
    client.release();
  }
}
