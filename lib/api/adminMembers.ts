import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import { MEMBER_STATUSES, PAGE_SIZE } from "@/constants/admin";

// 회원 목록 한 줄
export type AdminMember = {
  id: number;
  userId: string; // 로그인 아이디
  name: string;
  phone: string | null;
  joinedAt: Date | null;
  status: string;
  orderCount: number; // 주문 수 (취소 제외)
  totalSpent: number; // 총 결제액 (취소 제외)
};

// 회원 목록 조건 ("" = 조건 없음)
export type MemberFilter = {
  status: string;
  q: string; // 이름 또는 연락처
  from: string; // 가입 시작일
  to: string; // 가입 종료일
  sort: string;
  page: number;
};

export type MemberList = {
  members: AdminMember[];
  counts: Record<string, number>; // 상태별 회원 수
  allCount: number;
  total: number;
  page: number;
  totalPages: number;
};

// 정렬 방법 (주소창 값 → SQL)
const ORDER_BY: Record<string, string> = {
  recent: '"joinedAt" DESC NULLS LAST, id DESC',
  orders: '"orderCount" DESC, id DESC',
  spent: '"totalSpent" DESC, id DESC',
};

// 상태를 뺀 나머지 조건 : 관리자 계정은 항상 제외
// $1 = 이름 검색어, $2 = 숫자만 남긴 연락처 검색어
const MEMBER_WHERE = `
  FROM public.users u
 WHERE COALESCE(u.role, 'user') <> 'admin'
   AND ($1::text = ''
        OR strpos(lower(COALESCE(u.name, '')), lower($1::text)) > 0
        OR ($2::text <> ''
            AND strpos(regexp_replace(COALESCE(u.phone, ''), '[^0-9]', '', 'g'), $2::text) > 0))
   AND ($3::text = '' OR (u.created_at::timestamptz AT TIME ZONE 'Asia/Seoul')::date >= NULLIF($3::text, '')::date)
   AND ($4::text = '' OR (u.created_at::timestamptz AT TIME ZONE 'Asia/Seoul')::date <= NULLIF($4::text, '')::date)`;

// 회원 목록 조회
export async function getMembers(filter: MemberFilter): Promise<MemberList> {
  await connection();

  // 숫자·하이픈만 입력했을 때만 연락처로도 검색 (010-1234 → 0101234)
  const phone = /^[\d\s-]+$/.test(filter.q) ? filter.q.replace(/\D/g, "") : "";
  const params = [filter.q, phone, filter.from, filter.to];

  // 1. 상태별 회원 수
  const countResult = await pool.query<{ status: string; count: number }>(
    `SELECT COALESCE(u.status, '활성') AS status, COUNT(*)::int AS count
       ${MEMBER_WHERE}
      GROUP BY 1`,
    params,
  );
  const counts: Record<string, number> = {};
  for (const row of countResult.rows) counts[row.status] = row.count;
  const allCount = countResult.rows.reduce((sum, row) => sum + row.count, 0);

  // 2. 페이지 계산
  const status = MEMBER_STATUSES.includes(filter.status) ? filter.status : "";
  const total = status ? (counts[status] ?? 0) : allCount;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filter.page, totalPages);

  // 3. 그 페이지의 회원 10명
  const { rows } = await pool.query<AdminMember>(
    `SELECT u.id::int                  AS id,
            u.user_id                  AS "userId",
            COALESCE(u.name, '-')      AS name,
            u.phone,
            u.created_at               AS "joinedAt",
            COALESCE(u.status, '활성') AS status,
            (SELECT COUNT(*)::int
               FROM public.orders o
              WHERE o.user_id = u.id AND o.status <> '취소') AS "orderCount",
            (SELECT COALESCE(SUM(o.total_amount), 0)::int
               FROM public.orders o
              WHERE o.user_id = u.id AND o.status <> '취소') AS "totalSpent"
       ${MEMBER_WHERE}
        AND ($5::text = '' OR COALESCE(u.status, '활성') = $5::text)
      ORDER BY ${ORDER_BY[filter.sort] ?? ORDER_BY.recent}
      LIMIT ${PAGE_SIZE} OFFSET $6`,
    [...params, status, (page - 1) * PAGE_SIZE],
  );

  return { members: rows, counts, allCount, total, page, totalPages };
}

export type AdminMemberDetail = AdminMember & {
  address: string | null;
  birthDate: string | null; // "1994-10-04"
  gender: string | null; // "male" | "female"
  lastOrderedAt: Date | null; // 최근 주문일 (취소 제외)
};

// 회원 1명 상세 조회 (비밀번호는 조회하지 않음, 없으면 null)
export async function getMemberDetail(
  memberId: number,
): Promise<AdminMemberDetail | null> {
  await connection();
  const { rows } = await pool.query<AdminMemberDetail>(
    `SELECT u.id::int                             AS id,
            u.user_id                             AS "userId",
            COALESCE(u.name, '-')                 AS name,
            u.phone,
            u.created_at                          AS "joinedAt",
            COALESCE(u.status, '활성')            AS status,
            u.address,
            to_char(u.birth_date, 'YYYY-MM-DD')   AS "birthDate",
            u.gender,
            COUNT(o.id)::int                      AS "orderCount",
            COALESCE(SUM(o.total_amount), 0)::int AS "totalSpent",
            MAX(o.created_at)                     AS "lastOrderedAt"
       FROM public.users u
       LEFT JOIN public.orders o ON o.user_id = u.id AND o.status <> '취소'
      WHERE u.id = $1
        AND COALESCE(u.role, 'user') <> 'admin'
      GROUP BY u.id`,
    [memberId],
  );
  return rows[0] ?? null;
}

// 회원 상태 바꾸기 (활성 ↔ 비활성, 관리자·탈퇴 회원은 바꿀 수 없음)
export async function updateMemberStatus(
  memberId: number,
  from: string,
  to: string,
): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE public.users
        SET status = $3
      WHERE id = $1
        AND COALESCE(status, '활성') = $2
        AND COALESCE(role, 'user') <> 'admin'`,
    [memberId, from, to],
  );
  return rowCount === 1;
}
