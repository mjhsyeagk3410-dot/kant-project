"use server";

import { refresh } from "next/cache";
import { getSession } from "@/lib/session";
import { updateUserProfile } from "@/lib/auth";

export async function updateProfile(
  prevState: { error?: string; message?: string } | undefined,
  formData: FormData,
) {
  const session = await getSession();
  if (!session) return { error: "로그인이 필요합니다." };

  const name = (formData.get("name") as string)?.trim();
  const address = (formData.get("address") as string)?.trim();
  if (!name || !address) return { error: "이름과 주소는 필수입니다." };

  const gender = formData.get("gender");

  await updateUserProfile(session.userId, {
    name,
    address,
    phone: (formData.get("phone") as string) || null,
    birthDate: formData.get("birthDate") as string,
    gender: gender === "male" || gender === "female" ? gender : null,
  });

  refresh();
  return { message: "저장되었습니다." };
}
