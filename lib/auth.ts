import "server-only";
import { pool } from "@/lib/db";

export async function findUser(userId: string, password: string) {
  const { rows } = await pool.query(
    `select id, user_id from users
        where user_id = $1 and password = crypt($2, password)`,
    [userId, password],
  );
  return rows[0] ?? null;
}
