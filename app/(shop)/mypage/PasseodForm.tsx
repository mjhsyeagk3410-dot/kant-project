"use client";

import { useActionState } from "react";
import { updatePassword } from "./actions";

export default function PasswordForm() {
  const [state, formAction, pending] = useActionState(
    updatePassword,
    undefined,
  );
  return (
    <form action={formAction}>
      <h1>현재 비밀번호 *</h1>
      <input
        type="password"
        name="currentPassword"
        autoComplete="current-password"
        required
      />
      <h1>새 비밀번호 *</h1>
      <input
        type="password"
        name="newPassword"
        autoComplete="new-password"
        required
      />
      <h1>새 비밀번호 확인 *</h1>
      <input
        type="password"
        name="newPasswordConfirm"
        autoComplete="new-password"
        required
      />
      {state?.error && <p>{state.error}</p>}
      {state?.message && <p>{state.message}</p>}
      <button disabled={pending} className="btn">
        {pending ? "변경 중" : "비밀번호 변경"}
      </button>
    </form>
  );
}
