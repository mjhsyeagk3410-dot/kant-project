import "server-only";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";

// 배달 정보에 쓸 회원 정보 모양
export type Member = {
  name: string | null;
  phone: string | null;
  address: string | null;
};

// 지금 로그인한 회원의 정보 가져오기 (비로그인이면 null)
export async function getMember(): Promise<Member | null> {
  const session = await getSession();
  if (!session) return null;

  const { rows } = await pool.query(
    "SELECT name, phone, address FROM users WHERE id = $1 AND status = '활성'",
    [session.userId],
  );
  return rows[0] ?? null;
}
