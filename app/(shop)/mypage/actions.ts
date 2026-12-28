"use server";

import { refresh } from "next/cache";
import { getSession, deleteSession } from "@/lib/session";
import { updateUserProfile, changePassword, deleteUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { joinPhone } from "@/lib/phone";

export async function updateProfile(
  prevState: { error?: string; message?: string } | undefined,
  formData: FormData,
) {
  const session = await getSession();
  if (!session) return { error: "로그인이 필요합니다." };

  const name = (formData.get("name") as string)?.trim();
  const address = (formData.get("address") as string)?.trim();
  if (!name || !address) return { error: "이름과 주소는 필수입니다." };

  const phone = joinPhone(formData);
  if (phone === false) return { error: "연락처를 정확히 입력하세요." };

  const gender = formData.get("gender");

  const updated = await updateUserProfile(session.userId, {
    name,
    address,
    phone,
    birthDate: (formData.get("birthDate") as string) || null,
    gender: gender === "male" || gender === "female" ? gender : null,
  });
  if (!updated) return { error: "이용할 수 없는 계정입니다." };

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

export async function withdraw(
  prevState: { error?: string } | undefined,
  formData: FormData,
) {
  const session = await getSession();
  if (!session) return { error: "로그인이 필요합니다." };

  if (session.role === "admin")
    return { error: "관리자 계정은 탈퇴할 수 없습니다." };

  const password = formData.get("password") as string;
  if (!password) return { error: "비밀번호를 입력하세요." };

  if (formData.get("agree") !== "on")
    return { error: "탈퇴 안내에 동의해 주세요." };

  const deleted = await deleteUser(session.userId, password);
  if (!deleted) return { error: "비밀번호가 올바르지 않습니다." };

  await deleteSession();
  redirect("/");
}
