"use server";

import { refresh } from "next/cache";
import { ORDER_STATUSES } from "@/constants/admin";
import {
  type ActionResult,
  fail,
  getAdminId,
  NOT_ADMIN,
  SAVE_FAILED,
} from "@/lib/adminAuth";
import { updateOrderStatus } from "@/lib/api/adminOrders";

// 주문 상태 변경 : 결제완료 · 배송중 · 배송완료 · 취소 중 어느 상태로든 바꿀 수 있음
// from = 화면에 보이던 상태 (다른 관리자가 먼저 바꿨는지 확인하려고 받음)
export async function changeOrderStatus(
  orderId: number,
  from: string,
  to: string,
): Promise<ActionResult> {
  const adminId = await getAdminId();
  if (!adminId) return fail(NOT_ADMIN);
  if (!Number.isInteger(orderId)) return fail("주문번호가 올바르지 않아요.");
  if (!ORDER_STATUSES.includes(to)) return fail("바꿀 수 없는 상태예요.");
  if (from === to) return fail("지금과 같은 상태예요.");

  try {
    const changed = await updateOrderStatus(orderId, from, to, adminId);
    if (!changed) {
      return fail("주문 상태가 이미 바뀌었어요. 새로고침해 주세요.");
    }
  } catch (error) {
    console.error("주문 상태 변경 실패:", error);
    return fail(SAVE_FAILED);
  }

  refresh(); // 바뀐 상태로 화면 다시 그리기
  return { ok: true };
}
