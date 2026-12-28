"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Member } from "./getMember";
import { useCart, getItemPrice, getTotal } from "@/app/(shop)/cart/CartContext";
import { createOrder } from "./actions";

// 입력 칸 공통 스타일
const inputClass =
  "rounded border border-gary-500 px-4 py-2 placeholder:text-gray-400 read-only:text-gray-400";

export default function PaymentForm({ member }: { member: Member | null }) {
  const router = useRouter();

  // 장바구니 데이터 꺼내기
  const { cart } = useCart();

  // 배달 정보 입력값
  const [name, setName] = useState(""); // 이름 (처음엔 빈칸)
  const [phone1, setPhone1] = useState("010"); // 연락처 앞자리 (시안처럼 010을 미리 채움)
  const [phone2, setPhone2] = useState(""); // 연락처 가운데
  const [phone3, setPhone3] = useState(""); // 연락처 끝자리
  const [address, setAddress] = useState(""); // 주소

  // 추가: 저장하는 동안 버튼을 막아서 두 번 결제되는 것 방지
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 기본정보와 동일 체크 박스
  const [isSameAsUser, setIsSameAsUser] = useState(false);

  const handleSameAsUser = (checked: boolean) => {
    setIsSameAsUser(checked);

    if (checked && member) {
      const digits = (member.phone ?? "").replace(/\D/g, "");
      setName(member.name ?? "");
      setPhone1(digits.slice(0, 3) || "010");
      setPhone2(digits.slice(3, -4));
      setPhone3(digits.slice(-4));
      setAddress(member.address ?? "");
    } else {
      setName("");
      setPhone1("010");
      setPhone2("");
      setPhone3("");
      setAddress("");
    }
  };

  // 연락처는 숫자만 입력
  const onlyNumber = (value: string) => value.replace(/\D/g, "");

  // 총 합계
  const total = getTotal(cart);

  // 총 수량
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  // 장바구니로 이동
  const goToCart = () => router.push("/cart");

  // 결제하기
  const handlePayment = async () => {
    if (!name.trim()) return alert("이름을 입력해 주세요.");
    if (phone1.length !== 3 || phone2.length < 3 || phone3.length !== 4) {
      return alert("연락처를 정확히 입력해 주세요.");
    }

    if (!address.trim()) return alert("주소를 입력해 주세요.");

    const deliveryInfo = {
      name: name.trim(),
      phone: `${phone1}-${phone2}-${phone3}`,
      address: address.trim(),
    };

    // 서버에 저장 요청
    setIsSubmitting(true);
    const result = await createOrder(cart, deliveryInfo);

    if (!result.ok) {
      alert(result.error);
      setIsSubmitting(false);
      return;
    }

    router.push(`/payment/complete?orderId=${result.orderId}`);
  };

  // 장바구니가 비었을 때 (새로고침하거나 주소로 바로 들어온 경우 등)
  if (cart.length === 0) {
    return (
      <main className="mx-auto w-full max-w-content py-10">
        <h1>결제하기</h1>
        <p>&quot;결제할 상품이 없습니다.&quot;</p>
        <div>
          <button onClick={goToCart}>장바구니로 돌아가기</button>
        </div>
      </main>
    );
  }

  // 결제화면
  return (
    <main className="mx-auto w-full max-w-content py-10">
      <h1 className="text-3xl">결제하기</h1>

      {/* 배달 정보 */}
      <section>
        <h2 className="mt-8 pb-4 text-lg font-bold">배달 정보</h2>
        <div>
          <div className="flex items-center">
            <label htmlFor="name" className="w-36">
              이름
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              readOnly={isSameAsUser}
              placeholder="배달 수령자 이름을 입력하세요"
              className={`${inputClass} w-140 mb-5`}
            />
          </div>

          {/* 연락처 (3칸) */}
          <div className="flex items-center mb-5">
            <label htmlFor="phone1" className="w-36">
              연락처
            </label>
            <div className="flex gap-6">
              <input
                id="phone1"
                value={phone1}
                onChange={(e) => setPhone1(onlyNumber(e.target.value))}
                readOnly={isSameAsUser}
                inputMode="numeric"
                maxLength={3}
                className={`${inputClass} w-37.5 border-gray-400`}
              />
              <input
                value={phone2}
                onChange={(e) => setPhone2(onlyNumber(e.target.value))}
                readOnly={isSameAsUser}
                inputMode="numeric"
                maxLength={4}
                placeholder="입력하세요(4자리)"
                aria-label="연락처 가운데 자리"
                className={`${inputClass} w-45`}
              />
              <input
                value={phone3}
                onChange={(e) => setPhone3(onlyNumber(e.target.value))}
                readOnly={isSameAsUser}
                inputMode="numeric"
                maxLength={4}
                placeholder="입력하세요(4자리)"
                aria-label="연락처 끝자리"
                className={`${inputClass} w-45`}
              />
            </div>
          </div>

          {/* 주소 */}
          <div className="flex items-center">
            <label htmlFor="address" className="w-36">
              주소
            </label>
            <input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              readOnly={isSameAsUser}
              placeholder="배달 받으실 주소를 입력하세요"
              className={`${inputClass} w-140`}
            />
          </div>

          {/* 기본 정보와 동일 체크박스 */}
          {member && (
            <label className="flex w-fit cursor-pointer items-center gap-2 pt-4">
              <input
                type="checkbox"
                checked={isSameAsUser}
                onChange={(e) => handleSameAsUser(e.target.checked)}
                className="h-6 w-6"
              />
              기본 정보와 동일
            </label>
          )}
        </div>
      </section>

      {/* 주문 내역*/}
      <section className="mt-20">
        <h2 className="border-b border-gray-800 pb-4 text-lg font-bold">
          주문 내역
        </h2>
        <div className="grid grid-cols-[1fr_2fr_1fr_1fr] bg-gray-100 px-12 py-4 text-sm font-bold text-gray-900">
          <span>메뉴</span>
          <span>옵션</span>
          <span>수량</span>
          <span className="text-right">소계</span>
        </div>

        {/* 주문 상품 목록 */}
        <ul>
          {cart.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[1fr_2fr_1fr_1fr] border-b px-12 py-4 text-sm"
            >
              <span>{item.menu.name}</span>
              <span>
                {item.options.length > 0
                  ? item.options
                      .map((option) => `${option.name} * ${option.count}`)
                      .join(", ")
                  : "-"}
              </span>

              <span>{item.quantity}개</span>

              <span className="text-right">
                {getItemPrice(item).toLocaleString()}원
              </span>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-[1fr_2fr_1fr_1fr] items-center border-b bg-gray-100 px-12 py-4 text-lg font-bold text-gray-800">
          <span>총 합계</span>
          <span />
          <span>{totalQuantity}개</span>
          <span className="text-right">{total.toLocaleString()}원</span>
        </div>
      </section>

      {/* 하단 버튼 */}
      <div className="mt-16 flex justify-between">
        <button
          onClick={goToCart}
          className="w-72 rounded-lg border border-gray-800 py-4"
        >
          장바구니로 이동
        </button>
        <button
          onClick={handlePayment}
          disabled={isSubmitting}
          className="w-72 rounded-lg bg-[#922731] py-4 font-bold text-white disabled:opacity-50"
        >
          {isSubmitting ? "결제 중…" : "결제하기"}
        </button>
      </div>
    </main>
  );
}
