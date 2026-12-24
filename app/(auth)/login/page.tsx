"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";
import Link from "next/link";

export default function Login() {
  const [show, setShow] = useState(false);
  const [state, formAction, pending] = useActionState(login, undefined);
  return (
    <main className="flex flex-1 items-center justify-center py-20">
      {/* 폼: 세로로 쌓기 */}
      <form action={formAction} className="flex w-72 flex-col gap-2">
        <h1 className="font-bold">아이디</h1>
        <input
          name="id"
          id="userId"
          placeholder="아이디를 입력하세요"
          className="basic px-3"
          required
        />

        <h1 className="mt-2 font-bold">비밀번호</h1>
        {/* 비밀번호 칸 + 보기 버튼을 겹치게 배치 */}
        <div className="relative">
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

        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

        <button
          disabled={pending}
          className="btn mt-4 text-white cursor-pointer"
        >
          로그인
        </button>

        <Link
          href="/signup"
          className="text-center text-sm text-gray-600 hover:underline"
        >
          회원가입
        </Link>
      </form>
    </main>
  );
}
