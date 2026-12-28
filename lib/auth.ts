import "server-only";
import { pool } from "@/lib/db";

type NewUser = {
  userId: string;
  password: string;
  name: string;
  address: string;
  phone?: string | null;
  birthDate?: string | null;
  gender?: "male" | "female" | null;
};

// 로그인 시 서버에 아이디 조회
export async function findUser(userId: string, password: string) {
  const { rows } = await pool.query(
    `select id, user_id, role, status from users
        where user_id = $1 and password = crypt($2, password)`,
    [userId, password],
  );
  return rows[0] ?? null;
}

// 회원 가입 시 아이디 최종 중복 여부 조회
export async function createUser(user: NewUser) {
  try {
    await pool.query(
      `insert into users (user_id, password, name, address, phone, birth_date, gender)
            values ($1, crypt($2, gen_salt('bf')),$3, $4, $5, $6, $7)`,
      [
        user.userId,
        user.password,
        user.name,
        user.address,
        user.phone ?? null,
        user.birthDate ?? null,
        user.gender ?? null,
      ],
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

// 마이페이지 조회용 타입 선언
export type UserProfile = {
  user_id: string;
  name: string;
  phone: string | null;
  address: string;
  birth_date: string | null;
  gender: "male" | "female" | null;
};

// 마이페이지 정보 조회 (비밀번호 제외)
export async function getUserProfile(id: string): Promise<UserProfile | null> {
  const { rows } = await pool.query(
    `select user_id, name, phone, address,
            to_char(birth_date, 'YYYY-MM-DD') as birth_date, gender
       from users
      where id = $1 and status = '활성'`,
    [id],
  );
  return rows[0] ?? null;
}

// 마이페이지 정보 수정(아이디, 비밀번호는 수정 x)
export async function updateUserProfile(
  id: string,
  data: {
    name: string;
    address: string;
    phone: string | null;
    birthDate: string | null;
    gender: "male" | "female" | null;
  },
) {
  const { rowCount } = await pool.query(
    `update users
        set name = $2, address = $3, phone = $4, birth_date = $5, gender = $6
      where id = $1 and status = '활성'`,
    [id, data.name, data.address, data.phone, data.birthDate, data.gender],
  );
  return rowCount === 1;
}

export async function changePassword(
  id: string,
  current: string,
  next: string,
) {
  const { rowCount } = await pool.query(
    `update users set password = crypt($3, gen_salt('bf'))
        where id = $1 and password = crypt($2, password) and status = '활성'`,
    [id, current, next],
  );
  return rowCount === 1;
}

export async function deleteUser(id: string, password: string) {
  const { rowCount } = await pool.query(
    `update users
        set status     = '탈퇴',
            name       = '탈퇴회원',
            address    = '',
            phone      = null,
            birth_date = null,
            gender     = null
      where id = $1
        and password = crypt($2, password)
        and status = '활성'`,
    [id, password],
  );
  return rowCount === 1;
}
