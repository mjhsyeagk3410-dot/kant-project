import "server-only";
import { Pool } from "pg";
import fs from "node:fs";
import path from "node:path";

const certPath = path.join(process.cwd(), process.env.DATABASE_SSL_CERT_PATH!);

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { ca: fs.readFileSync(certPath, "utf-8") },
});

pool.on("error", (error) => console.error("DB pool 오류", error.message));
