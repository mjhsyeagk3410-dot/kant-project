"use client";

import { useActionState, useEffect, useState } from "react";
import { withdraw } from "./actions";

export default function WithdrawForm() {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <div className="bg-gray-100 px-8 py-4">
        <h2 className="font-bold text-black">회원 탈퇴</h2>
      </div>
      <div className="flex items-center justify-between border-b px-8 py-4">
        <p className="text-sm text-gray-600">
          탈퇴하면 계정 정보가 삭제되며 되돌릴 수 없습니다.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-72 rounded-lg border border-red-600 py-4 font-bold text-red-600"
        >
          회원 탈퇴
        </button>
      </div>
      {open && <WithdrawModal onClose={() => setOpen(false)} />}
    </section>
  );
}

function WithdrawModal({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(withdraw, undefined);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, pending]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={() => !pending && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdrawTitle"
        className="w-full max-w-md rounded-lg bg-white p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="withdrawTitle" className="text-xl font-bold">
          회원 탈퇴
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          탈퇴하면 계정 정보가 삭제되며 되돌릴 수 없습니다.
        </p>
        <form action={formAction} className="mt-6 flex flex-col gap-4">
          <label htmlFor="withdrawPassword" className="font-bold">
            비밀번호 확인 *
          </label>
          <input
            type="password"
            name="password"
            id="withdrawPassword"
            autoComplete="current-password"
            placeholder="비밀번호를 입력하세요."
            className="basic w-full px-3"
            autoFocus
            required
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="agree" required />위 내용을 확인했으며
            탈퇴에 동의합니다.
          </label>
          {state?.error && (
            <p className="text-sm text-red-600">{state.error}</p>
          )}

          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="flex-1 rounded-lg border border-gray-800 py-4 disabled:opacity-50"
            >
              취소
            </button>
            <button
              disabled={pending}
              className="flex-1 rounded-lg bg-red-600 py-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "처리 중..." : "탈퇴하기"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
