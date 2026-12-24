"use client";

import { useState, useActionState } from "react";
import { signup, checkUserId } from "./actions";

export default function Signup() {
  const [show, setShow] = useState(false);
  const [state, formAction, pending] = useActionState(signup, undefined);
  const [userId, setUserId] = useState("");
  const [idCheck, setIdCheck] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleCheck() {
    setIdCheck(await checkUserId(userId));
  }

  return (
    <main className="flex flex-1 items-center justify-center py-20">
      <form action={formAction} className="flex w-72 flex-col gap-2">
        <h2 className="mb-1 text-center text-xl font-bold">회원가입</h2>
        <p className="mb-3 text-center text-sm text-gray-500">
          필수 정보(*)를 입력하세요
        </p>

        <h1 className="font-bold">이름 *</h1>
        <input name="name" className="basic px-3" required />

        <h1 className="mt-2 font-bold">ID *</h1>
        <div className="flex gap-2">
          <input
            name="id"
            id="userId"
            placeholder="아이디를 입력하세요"
            className="basic min-w-0 flex-1 px-3"
            value={userId}
            onChange={(e) => {
              setUserId(e.target.value);
              setIdCheck(null);
            }}
            required
          />
          <button
            type="button"
            onClick={handleCheck}
            className="shrink-0 rounded-lg border border-gray-800 px-3 text-sm"
          >
            중복 확인
          </button>
        </div>
        {idCheck && (
          <p
            className={`text-sm ${idCheck.ok ? "text-green-600" : "text-red-600"}`}
          >
            {idCheck.message}
          </p>
        )}

        <h1 className="mt-2 font-bold">비밀번호 *</h1>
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

        <h1 className="mt-2 font-bold">비밀번호 확인 *</h1>
        <input
          name="passwordConfirm"
          id="passwordConfirm"
          type={show ? "text" : "password"}
          placeholder="비밀번호를 입력하세요"
          className="basic px-3"
          required
        />

        <h1 className="mt-2 font-bold">연락처</h1>
        <input name="phone" className="basic px-3" />

        <h1 className="mt-2 font-bold">주소 *</h1>
        <input name="address" className="basic px-3" required />

        <h1 className="mt-2 font-bold">생년월일</h1>
        <input name="birth_date" type="date" className="basic px-3" />

        <h1 className="mt-2 font-bold">성별</h1>
        <div className="flex gap-6">
          <label className="flex items-center gap-1">
            <input type="radio" name="gender" value="male" />
            남성
          </label>
          <label className="flex items-center gap-1">
            <input type="radio" name="gender" value="female" />
            여성
          </label>
        </div>

        <label className="mt-4 flex items-start gap-2 text-sm">
          <input type="checkbox" name="agree" className="mt-1" required />
          이용약관 개인정보 수집 정보이용에 동의 합니다.
        </label>

        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

        <button
          disabled={pending || !idCheck?.ok}
          className="btn mt-4 text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          가입하기
        </button>
      </form>
    </main>
  );
}
