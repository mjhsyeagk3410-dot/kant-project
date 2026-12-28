"use client";

import { useState, useActionState } from "react";
import { signup, checkUserId } from "./actions";
import PhoneInput from "@/components/PhoneInput";

// 한 줄 공통 스타일 (마이페이지와 같은 양식) : 왼쪽 항목명 | 오른쪽 입력칸
const row = "grid grid-cols-[160px_1fr] items-center gap-4 px-8 py-4";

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
      <form action={formAction} className="w-full max-w-2xl">
        <section>
          {/* 섹션 머리줄 (마이페이지의 "회원 정보" 줄과 같은 양식) */}
          <div className="flex items-baseline justify-between bg-gray-100 px-8 py-4">
            <h2 className="font-bold text-black">회원가입</h2>
            <p className="text-sm text-gray-500">필수 정보(*)를 입력하세요</p>
          </div>

          <div className={row}>
            <label htmlFor="name" className="font-bold">
              이름 *
            </label>
            <input
              id="name"
              name="name"
              placeholder="이름을 입력하세요"
              className="basic px-3"
              required
            />
          </div>

          <div className={row}>
            <label htmlFor="userId" className="font-bold">
              ID *
            </label>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  name="id"
                  id="userId"
                  placeholder="아이디를 입력하세요"
                  className="basic px-3"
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
                  className="shrink-0 self-stretch rounded-lg border border-gray-800 px-3 text-sm"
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
            </div>
          </div>

          <div className={row}>
            <label htmlFor="password" className="font-bold">
              비밀번호 *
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

          <div className={row}>
            <label htmlFor="passwordConfirm" className="font-bold">
              비밀번호 확인 *
            </label>
            <input
              name="passwordConfirm"
              id="passwordConfirm"
              type={show ? "text" : "password"}
              placeholder="비밀번호를 한 번 더 입력하세요"
              className="basic px-3"
              required
            />
          </div>

          <div className={row}>
            <span className="font-bold">연락처 *</span>
            {/* PhoneInput 은 칸 너비가 w-full 이라 바깥에서 다른 칸과 같은 폭(w-72)으로 맞춤 */}
            <div className="w-72">
              <PhoneInput required />
            </div>
          </div>

          <div className={row}>
            <label htmlFor="address" className="font-bold">
              주소 *
            </label>
            <input
              id="address"
              name="address"
              placeholder="주소를 입력하세요"
              className="basic px-3"
              required
            />
          </div>

          <div className={row}>
            <label htmlFor="birthDate" className="font-bold">
              생년월일
            </label>
            <input
              id="birthDate"
              name="birth_date"
              type="date"
              className="basic px-3"
            />
          </div>

          <div className={row}>
            <span className="font-bold">성별</span>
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
          </div>
        </section>

        {/* 하단 : 약관 동의 + 오류 메시지 + 가입 버튼 */}
        <div className="mt-8 flex flex-col items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="agree" required />
            이용약관 개인정보 수집 정보이용에 동의 합니다.
          </label>
          {state?.error && (
            <p className="text-sm text-red-600">{state.error}</p>
          )}
          <button
            disabled={pending || !idCheck?.ok}
            className="btn text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            가입하기
          </button>
        </div>
      </form>
    </main>
  );
}
