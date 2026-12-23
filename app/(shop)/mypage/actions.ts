"use server";

import { refresh } from "next/cache";
import { getSession } from "@/lib/session";
import { updateUserProfile, changePassword } from "@/lib/auth";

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

export async function updatePassword(
  prevState: { error?: string; message?: string } | undefined,
  formData: FormData,
) {
  const session = await getSession();
  if (!session) return { error: "로그인이 필요합니다" };

  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const newPasswordConfirm = formData.get("newPasswordConfirm") as string;

  if (!currentPassword || !newPassword || !newPasswordConfirm)
    return { error: "모든 비밀 번호 칸을 입력하세요" };

  if (newPassword !== newPasswordConfirm)
    return { error: "비밀번호가 정확하지 않습니다." };

  if (newPassword === currentPassword)
    return { error: "현재 비밀번호와 다른 비밀 번호를 입력하세요." };

  const changed = await changePassword(
    session.userId,
    currentPassword,
    newPassword,
  );
  if (!changed) return { error: "현재 비밀 번호가 올바르지 않습니다." };

  return { message: "비밀번호가 변경되었습니다." };
}
