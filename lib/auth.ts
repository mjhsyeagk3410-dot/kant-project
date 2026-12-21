import "server-only";
import { pool } from "@/lib/db";

// 로그인 시 서버에 아이디 조회
export async function findUser(userId: string, password: string) {
  const { rows } = await pool.query(
    `select id, user_id from users
        where user_id = $1 and password = crypt($2, password)`,
    [userId, password],
  );
  return rows[0] ?? null;
}

// 회원 가입 시 아이디 최종 중복 여부 조회
export async function createUser(userId: string, password: string) {
  try {
    await pool.query(
      `insert into users (user_id, password)
            values ($1, crypt($2, gen_salt('bf')))`,
      [userId, password],
    );
    return { ok: true as const };
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return { ok: false as const, error: "이미 사용중인 아이디입니다." };
    }
    throw error;
  }
}

// 아이디 중복 확인 버튼 시 중복 여부 조회
export async function isUserIdTaken(userId: string) {
  const { rows } = await pool.query(`select 1 from users where user_id = $1`, [
    userId,
  ]);
  return rows.length > 0;
}

export async function checkUserId(userId: string) {
  if (!userId) return { ok: false, message: "아이디를 입력하세요" };
  const taken = await isUserIdTaken(userId);
  return taken
    ? { ok: false, message: "이미 사용중인 아이디입니다." }
    : { ok: true, message: "사용 가능한 아이디입니다." };
}
