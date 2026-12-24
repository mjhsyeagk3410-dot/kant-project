"use client";

import { useActionState } from "react";
import { withdraw } from "./actions";

const row = "grid grid-cols-[200px_1fr] items-center gap-4 border-b px-8 py-4";

export default function WithdrawForm() {
  const [state, formAction, pending] = useActionState(withdraw, undefined);

  return (
    <form action={formAction}>
      <section>
        <div className="bg-gray-100 px-8 py-4">
          <h2 className="font-bold text-black">회원 탈퇴</h2>
        </div>

        <p className="border-b px-8 py-4 text-sm text-gray-600">
          탈퇴하면 계정 정보가 삭제되며 되돌릴 수 없습니다.
        </p>

        <div className={row}>
          <label htmlFor="withdrawPassword">비밀번호 확인 *</label>
          <input
            id="withdrawPassword"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="비밀번호를 입력하세요"
            className="basic px-3"
            required
          />
        </div>

        <label className="flex items-center gap-2 border-b px-8 py-4 text-sm">
          <input type="checkbox" name="agree" required />위 내용을 확인했으며
          탈퇴에 동의합니다.
        </label>
      </section>

      <div className="mt-8 flex items-center justify-end gap-6">
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        <button
          disabled={pending}
          className="w-72 rounded-lg border border-red-600 py-4 font-bold text-red-600 disabled:curdor-not-allowed disabled:opacity-50"
        >
          {pending ? "처리 중..." : "회원 탈퇴"}
        </button>
      </div>
    </form>
  );
}
