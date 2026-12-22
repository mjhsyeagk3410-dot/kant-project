"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { mockUser } from "./mockUser";

// 입력 칸 공통 스타일
const inputClass =
  "rounded border border-gary-500 px-4 py-2 placeholder:text-gray-400 read-only:bg-gray-50";

export default function PaymentPage() {
  const router = useRouter();

  const user = mockUser;

  // 연락처 칸 3개로 나누기
  const [phone1, phone2, phone3] = user.phone.split("-");

  // 총 합계
  //const total = getTotal(cart);

  // 마이페이지로 이동
  const goToMypage = () => router.push("/app/mypage");
  // 뒤로가기 -> 장바구니 이동
  const goToCart = () => router.push("/app/(shop)/cart");

  // 결제하기
  const handlePayment = () => {
    alert("결제가 완료되었습니다.");
    clearCart();
    // 결제/주문 내역 페이지로 이동
    router.push("/app/(shop)/orders");
  };

  // 장바구니가 비었을 때 (새로고침하거나 주소로 바로 들어온 경우 등)
  // if (cart.length === 0) {
  //   return (
  //     <main>
  //       <h1>결제하기</h1>
  //       <p>"결제할 상품이 없습니다.</p>
  //       <div>
  //         <button onClick={goToCart}>장바구니로 돌아가기</button>
  //       </div>
  //     </main>
  //   );
  // }

  // 결제화면
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl">결제하기</h1>
      <section>
        <h2>배달 정보</h2>
        <div>
          <div>
            <label>이름</label>
            <input id="name" value={user.name} readOnly />
          </div>
          <div className="flex gap-6">
            <label>연락처</label>
            <input
              id="phone1"
              value={phone1}
              readOnly
              className={`${inputClass} w-37.5`}
            />
            <input
              value={phone2}
              readOnly
              aria-label="연락처 가운데자리"
              className={`${inputClass} w-37.5`}
            />
            <input
              value={phone3}
              readOnly
              aria-label="연락처 끝자리"
              className={`${inputClass} w-37.5`}
            />
          </div>
          <div>
            <label>주소</label>
            <input
              id="address"
              value={user.address}
              readOnly
              className={`${inputClass} w-70`}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
