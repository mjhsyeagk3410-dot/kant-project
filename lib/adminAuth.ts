import "server-only";
import { getSession } from "@/lib/session";

// 서버 액션(저장·변경)의 결과 모양
export type ActionResult = { ok: true } | { ok: false; error: string };

export const fail = (error: string) => ({ ok: false as const, error });

// 관리자인지 확인하고 관리자 회원 번호를 돌려줌 (아니면 null)
// 서버 액션은 주소를 알면 누구나 부를 수 있어서, 저장하기 전에 꼭 확인해야 함
export async function getAdminId(): Promise<string | null> {
  const session = await getSession();
  return session?.role === "admin" ? session.userId : null;
}

export const NOT_ADMIN = "관리자만 할 수 있어요. 다시 로그인해 주세요.";
export const SAVE_FAILED = "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
