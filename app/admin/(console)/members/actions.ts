"use server";

import { refresh } from "next/cache";
import {
  type ActionResult,
  fail,
  getAdminId,
  NOT_ADMIN,
  SAVE_FAILED,
} from "@/lib/adminAuth";
import { updateMemberStatus } from "@/lib/api/adminMembers";

// 회원 비활성화(active = false) · 다시 활성화(active = true)
export async function setMemberActive(
  memberId: number,
  active: boolean,
): Promise<ActionResult> {
  if (!(await getAdminId())) return fail(NOT_ADMIN);
  if (!Number.isInteger(memberId)) return fail("회원 번호가 올바르지 않아요.");

  try {
    const changed = active
      ? await updateMemberStatus(memberId, "비활성", "활성")
      : await updateMemberStatus(memberId, "활성", "비활성");
    if (!changed) {
      return fail("회원 상태가 이미 바뀌었어요. 새로고침해 주세요.");
    }
  } catch (error) {
    console.error("회원 상태 변경 실패:", error);
    return fail(SAVE_FAILED);
  }

  refresh(); // 바뀐 상태로 화면 다시 그리기
  return { ok: true };
}
