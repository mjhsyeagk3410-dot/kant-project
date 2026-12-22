"use client";

import { useActionState } from "react";
import { updateProfile } from "./actions";
import type { UserProfile } from "@/lib/auth";

export default function ProfileForm({ profile }: { profile: UserProfile }) {
  const [state, formAction, pending] = useActionState(updateProfile, undefined);

  return (
    <form action={formAction}>
      <h1>이름 *</h1>
      <input name="name" defaultValue={profile.name} required />

      <h1>ID</h1>
      <input value={profile.user_id} readOnly />

      <h1>연락처</h1>
      <input
        name="phone"
        defaultValue={profile.phone ?? ""}
        placeholder="010-1234-5678"
      />

      <h1>주소 *</h1>
      <input name="address" defaultValue={profile.address} required />

      <h1>생년월일</h1>
      <input
        type="date"
        name="birthDate"
        defaultValue={profile.birth_date ?? ""}
      />

      <h1>성별</h1>
      <label>
        <input
          type="radio"
          name="gender"
          value="male"
          defaultChecked={profile.gender === "male"}
        />
        남성
      </label>
      <label>
        <input
          type="radio"
          name="gender"
          value="female"
          defaultChecked={profile.gender === "female"}
        />
        여성
      </label>

      {state?.error && <p>{state.error}</p>}
      {state?.message && <p>{state.message}</p>}
      <button disabled={pending} className="btn">
        {pending ? "저장 중..." : "저장하기"}
      </button>
    </form>
  );
}
