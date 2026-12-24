"use server";
import { redirect } from "next/navigation";
import { findUser } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { ST } from "next/dist/shared/lib/utils";

export async function login(
  prevState: { error?: string } | undefined,
  formData: FormData,
) {
  const userId = formData.get("id") as string;
  const password = formData.get("password") as string;

  const user = await findUser(userId, password);
  if (!user) return { error: "아이디 또는 비밀번호가 틀렸습니다." };

  if (user.role !== "admin") redirect("/admin/denied");

  await createSession(String(user.id), user.role);
  redirect("/admin");
}
