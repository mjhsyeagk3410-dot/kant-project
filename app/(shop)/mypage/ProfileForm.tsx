"use client";

import { useActionState } from "react";
import { updateProfile } from "./actions";
import type { UserProfile } from "@/lib/auth";

// 한 줄 공통 스타일 (장바구니 목록 한 줄과 같은 양식) : 왼쪽 항목명 | 오른쪽 입력칸
const row = "grid grid-cols-[200px_1fr] items-center gap-4 border-b px-8 py-4";

export default function ProfileForm({ profile }: { profile: UserProfile }) {
  const [state, formAction, pending] = useActionState(updateProfile, undefined);

  return (
    <form action={formAction}>
      <section>
        {/* 섹션 머리줄 (장바구니의 "주문 내역" 줄과 같은 양식) */}
        <div className="flex justify-between bg-gray-100 px-8 py-4">
          <h2 className="font-bold text-black">회원 정보</h2>
        </div>

        <div className={row}>
          <label htmlFor="name" className="font-bold">
            이름 *
          </label>
          <input
            id="name"
            name="name"
            defaultValue={profile.name}
            placeholder="이름을 입력하세요"
            className="basic px-3"
            required
          />
        </div>

        <div className={row}>
          <label htmlFor="userId" className="font-bold">
            ID
          </label>
          {/* 아이디는 수정 불가 : 회색으로 구분 */}
          <input
            id="userId"
            value={profile.user_id}
            readOnly
            className="basic bg-gray-100 px-3 text-gray-500"
          />
        </div>

        <div className={row}>
          <label htmlFor="phone" className="font-bold">
            연락처
          </label>
          <input
            id="phone"
            name="phone"
            defaultValue={profile.phone ?? ""}
            placeholder="010-1234-5678"
            className="basic px-3"
          />
        </div>

        <div className={row}>
          <label htmlFor="address" className="font-bold">
            주소 *
          </label>
          <input
            id="address"
            name="address"
            defaultValue={profile.address}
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
            type="date"
            name="birthDate"
            defaultValue={profile.birth_date ?? ""}
            className="basic px-3"
          />
        </div>

        <div className={row}>
          <span className="font-bold">성별</span>
          <div className="flex gap-6">
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="gender"
                value="male"
                defaultChecked={profile.gender === "male"}
              />
              남성
            </label>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="gender"
                value="female"
                defaultChecked={profile.gender === "female"}
              />
              여성
            </label>
          </div>
        </div>
      </section>

      {/* 하단 : 결과 메시지 + 저장 버튼 (장바구니 하단 버튼과 같은 양식) */}
      <div className="mt-8 flex items-center justify-end gap-6">
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state?.message && (
          <p className="text-sm text-green-700">{state.message}</p>
        )}
        <button
          disabled={pending}
          className="btn text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "저장 중..." : "저장하기"}
        </button>
      </div>
    </form>
  );
}
