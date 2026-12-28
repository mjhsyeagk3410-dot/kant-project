"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";
import Link from "next/link";

// 한 줄 공통 스타일 (마이페이지와 같은 양식) : 왼쪽 항목명 | 오른쪽 입력칸
const row = "grid grid-cols-[160px_1fr] items-center gap-4 px-8 py-4";

export default function Login() {
  const [show, setShow] = useState(false);
  const [state, formAction, pending] = useActionState(login, undefined);
  return (
    <main className="flex flex-1 items-center justify-center py-20">
      <form action={formAction} className="w-full max-w-xl">
        <section>
          {/* 섹션 머리줄 (마이페이지의 "회원 정보" 줄과 같은 양식) */}
          <div className="bg-gray-100 px-8 py-4">
            <h2 className="font-bold text-black">로그인</h2>
          </div>

          <div className={row}>
            <label htmlFor="userId" className="font-bold">
              아이디
            </label>
            <input
              name="id"
              id="userId"
              placeholder="아이디를 입력하세요"
              className="basic px-3"
              required
            />
          </div>

          <div className={row}>
            <label htmlFor="password" className="font-bold">
              비밀번호
            </label>
            {/* 비밀번호 칸 + 보기 버튼을 겹치게 배치 */}
            <div className="relative w-72">
              <input
                name="password"
                id="password"
                type={show ? "text" : "password"}
                placeholder="비밀번호를 입력하세요"
                className="basic px-3 pr-16"
                required
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500"
              >
                {show ? "숨기기" : "보기"}
              </button>
            </div>
          </div>
        </section>

        {/* 하단 : 오류 메시지 + 버튼 */}
        <div className="mt-8 flex flex-col items-center gap-4">
          {state?.error && (
            <p className="text-sm text-red-600">{state.error}</p>
          )}
          <button
            disabled={pending}
            className="btn text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            로그인
          </button>
          <Link
            href="/signup"
            className="text-center text-sm text-gray-600 hover:underline"
          >
            회원가입
          </Link>
        </div>
      </form>
    </main>
  );
}
