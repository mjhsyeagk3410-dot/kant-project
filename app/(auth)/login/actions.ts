"use server";
import { redirect } from "next/navigation";
import { findUser } from "@/lib/auth";
import { createSession } from "@/lib/session";

export async function login(
  prevState: { error?: string } | undefined,
  formData: FormData,
) {
  const userId = formData.get("id") as string;
  const password = formData.get("password") as string;

  const user = await findUser(userId, password);
  if (!user) return { error: "아이디 또는 비밀번호가 틀렸습니다." };

  if (user.status === "비활성")
    return { error: "비활성화된 계정입니다. 관리자에게 문의하세요" };

  if (user.status !== "활성")
    return { error: "아이디 또는 비밀번호가 틀렸습니다." };

  await createSession(String(user.id), user.role);
  redirect("/");
}
