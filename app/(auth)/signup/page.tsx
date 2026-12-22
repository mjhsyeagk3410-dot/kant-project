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
    <>
      <form action={formAction}>
        <h1>이름 *</h1>
        <input name="name" required />
        <h1>ID *</h1>
        <input
          name="id"
          id="userId"
          placeholder="아이디를 입력하세요"
          value={userId}
          onChange={(e) => {
            setUserId(e.target.value);
            setIdCheck(null);
          }}
          required
        />
        <button type="button" onClick={handleCheck} className="basic">
          중복 확인
        </button>
        {idCheck && <p>{idCheck.message}</p>}
        <h1>비밀번호 *</h1>
        <input
          name="password"
          id="password"
          type={show ? "text" : "password"}
          placeholder="비밀번호를 입력하세요"
          required
        />
        <h1>비밀번호 확인 *</h1>
        <input
          name="passwordConfirm"
          id="passwordConfirm"
          type={show ? "text" : "password"}
          placeholder="비밀번호를 입력하세요"
          required
        />
        <h1>연락처</h1>
        <input name="phone" />
        <h1>주소 *</h1>
        <input name="address" required />
        <h1>생년월일</h1>
        <input name="birth_date" />
        <h1>성별</h1>
        <label>
          <input type="radio" name="gender" value="male" />
          남성
        </label>
        <label>
          <input type="radio" name="gender" value="female" />
          여성
        </label>
        <label>
          <input type="checkbox" name="agree" required />
          이용약관 개인정보 수집 정보이용에 동의 합니다.
        </label>
        {state?.error && <p>{state.error}</p>}
        <button disabled={pending || !idCheck?.ok} className="btn">
          가입하기
        </button>
        <h1>필수 정보(*)를 입력하세요</h1>
      </form>
    </>
  );
}
