import "server-only";
import { createClient } from "@supabase/supabase-js";

// 상품 이미지를 올리는 Supabase Storage 의 버킷(폴더) 이름
const BUCKET = "menu-images";

// 버킷에 접근하는 도구 (.env.local 에 값이 없으면 null)
// SUPABASE_SECRET_KEY 는 모든 권한이 있는 키라서 서버에서만 써야 함
export function getImageBucket() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) return null;

  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage.from(BUCKET);
}
