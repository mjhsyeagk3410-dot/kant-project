"use server";

import { redirect } from "next/navigation";
import { createUser } from "@/lib/auth";
import { isUserIdTaken } from "@/lib/auth";
import { joinPhone } from "@/lib/phone";

export async function signup(
  prevState: { error?: string } | undefined,
  formData: FormData,
) {
  const userId = formData.get("id") as string;
  const password = formData.get("password") as string;
  const passwordConfirm = formData.get("passwordConfirm") as string;
  const phone = joinPhone(formData);
  if (!phone) return { error: "연락처를 정확히 입력하세요." };

  if (!userId || !password) return { error: "필수 정보를(*)를 입력하세요." };
  if (password != passwordConfirm)
    return { error: "비밀번호가 일치하지 않습니다." };
  if (formData.get("agree") != "on")
    return { error: "약관에 동의해야 가입할 수 있습니다." };
  const result = await createUser({
    userId,
    password,
    name: formData.get("name") as string,
    address: formData.get("address") as string,
    phone,
    birthDate: (formData.get("birth_date") as string) || null,
    gender: (formData.get("gender") as "male" | "female") || null,
  });

  if (!result.ok) return { error: result.error };

  redirect("/login");
}

export async function checkUserId(userId: string) {
  if (!userId) return { ok: false, message: "아이디를 입력하세요" };
  const taken = await isUserIdTaken(userId);
  return taken
    ? { ok: false, message: "이미 사용중인 아이디입니다." }
    : { ok: true, message: "사용 가능한 아이디입니다." };
}
