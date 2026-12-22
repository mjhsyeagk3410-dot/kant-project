"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";
import Link from "next/link";

export default function Login() {
  const [show, setShow] = useState(false);
  const [state, formAction, pending] = useActionState(login, undefined);
  return (
    <>
      <form action={formAction}>
        <h1>아이디</h1>
        <input
          name="id"
          id="userId"
          placeholder="아이디를 입력하세요"
          required
        />
        <h1>비밀 번호</h1>
        <input
          name="password"
          id="password"
          type={show ? "text" : "password"}
          placeholder="비밀번호를 입력하세요"
          required
        />
        {state?.error && <p>{state.error}</p>}
        <button type="button" onClick={() => setShow((v) => !v)}>
          {show ? "숨기기" : "보기"}
        </button>

        <button disabled={pending} className="btn">
          로그인
        </button>
        <Link href="/signup">회원 가입</Link>
      </form>
    </>
  );
}
