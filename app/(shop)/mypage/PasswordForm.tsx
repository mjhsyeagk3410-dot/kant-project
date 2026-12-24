"use client";

import { useActionState, useState } from "react";
import { updatePassword } from "./actions";

// 한 줄 공통 스타일 (장바구니 목록 한 줄과 같은 양식) : 왼쪽 항목명 | 오른쪽 입력칸
const row = "grid grid-cols-[200px_1fr] items-center gap-4 border-b px-8 py-4";

export default function PasswordForm() {
  // 비밀번호 보기/숨기기 (세 칸 모두 함께 바뀜)
  const [show, setShow] = useState(false);
  const [state, formAction, pending] = useActionState(
    updatePassword,
    undefined,
  );

  return (
    <form action={formAction}>
      <section>
        {/* 섹션 머리줄 : 오른쪽 보기 버튼은 장바구니의 "전체삭제" 버튼과 같은 양식 */}
        <div className="flex justify-between bg-gray-100 px-8 py-4">
          <h2 className="font-bold text-black">비밀번호 변경</h2>
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="text-gray-700 text-sm border p-1 border-gray-300"
          >
            {show ? "비밀번호 숨기기" : "비밀번호 보기"}
          </button>
        </div>

        <div className={row}>
          <label htmlFor="currentPassword" className="font-bold">
            현재 비밀번호 *
          </label>
          <input
            id="currentPassword"
            type={show ? "text" : "password"}
            name="currentPassword"
            autoComplete="current-password"
            placeholder="현재 비밀번호를 입력하세요"
            className="basic px-3"
            required
          />
        </div>

        <div className={row}>
          <label htmlFor="newPassword" className="font-bold">
            새 비밀번호 *
          </label>
          <input
            id="newPassword"
            type={show ? "text" : "password"}
            name="newPassword"
            autoComplete="new-password"
            placeholder="새 비밀번호를 입력하세요"
            className="basic px-3"
            required
          />
        </div>

        <div className={row}>
          <label htmlFor="newPasswordConfirm" className="font-bold">
            새 비밀번호 확인 *
          </label>
          <input
            id="newPasswordConfirm"
            type={show ? "text" : "password"}
            name="newPasswordConfirm"
            autoComplete="new-password"
            placeholder="새 비밀번호를 한 번 더 입력하세요"
            className="basic px-3"
            required
          />
        </div>
      </section>

      {/* 하단 : 결과 메시지 + 변경 버튼 (장바구니 하단 버튼과 같은 양식) */}
      <div className="mt-8 flex items-center justify-end gap-6">
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state?.message && (
          <p className="text-sm text-green-700">{state.message}</p>
        )}
        <button
          disabled={pending}
          className="btn text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "변경 중..." : "비밀번호 변경"}
        </button>
      </div>
    </form>
  );
}
