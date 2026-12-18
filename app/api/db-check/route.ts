import { connection } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  // 빌드 시점이 아닌 실제 요청에서 DB를 조회합니다.
  await connection();
  // 바꾼 줄 : menus 테이블 행 개수 세기 (::int = bigint 결과를 숫자로 바꿔서 문자열 "45" 대신 숫자 45 로)
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM public.menus",
  );
  return Response.json(result.rows[0]);
}
