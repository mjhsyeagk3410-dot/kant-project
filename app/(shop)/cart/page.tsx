"use client";

import { useState } from "react";
// 다른 페이지로 이동시키는 next.js 도구 (결제, 메뉴 페이지 이동용)
import { useRouter } from "next/navigation";
// 타입과 데이터 가져오기
import type { CartItem } from "@/app/(shop)/cart/types";
import { mockCart } from "@/app/(shop)/cart/mockCart";

// 한 줄의 금액 계산 함수
// 계산식: (버거 기본 가격 + 옵션 가격 합계) * 수량
// state를 쓰지 않는 계산이라 컴포넌트 밖에 둠
function getItemPrice(item: CartItem) {
  const optionTotal = item.options.reduce(
    (sum, option) => sum + option.price * option.count,
    0,
  );
  return (item.menu.price + optionTotal) * item.quantity;
}

// 장바구니 페이지 컴포넌트
export default function CartPage() {
  // 페이지 이동 도구 준비
  const router = useRouter();

  // 장바구니 임시 데이터 (삭제할 것!!!)
  const [cart, setCart] = useState<CartItem[]>(mockCart);

  // 수량 증가
  const increase = (id: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  // 수량 감소 : 최소 1개(1개 밑으로 내려가지 않음)
  const decrease = (id: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item,
      ),
    );
  };

  // 장바구니 목록 한 줄 삭제 (x버튼)
  const removeItem = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // 장바구니 전체 삭제
  const clearCart = () => {
    if (confirm("장바구니를 모두 비울까요?")) {
      setCart([]);
    }
  };

  // 메뉴 페이지로 이동 ⭐
  const goToMenu = () => router.push("/");

  // 결제 페이지로 이동 ⭐
  const goToPayment = () => router.push("/payment");

  // 장바구니가 비었을 때
  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-3xl">장바구니</h1>
        <div>
          <p className="mt-8 text-2xl">장바구니가 비었습니다.</p>
          <button onClick={goToMenu}>메뉴추가하기</button>
        </div>
      </main>
    );
  }

  // 장바구니가 있을 때
  return (
    <main>
      <h1 className="text-3xl">장바구니</h1>
      <section>
        <div>
          <h2 className="font-bold">주문 내역</h2>
          <button onClick={clearCart}>전체삭제</button>
        </div>

        <div className="grid grid-cols-[100px_1fr_1.5fr_140px_120px_40px] items-center gap-4 border-b px-4 py-4 text-center text-sm font-bold">
          <span className="col-span-2">상품 정보</span>
          <span>옵션</span>
          <span>수량</span>
          <span>소계</span>
          <span />
        </div>

        <ul>
          {cart.map((item) => (
            <li key={item.id}>
              {/* 상품 이미지 */}
              <div className="h-24 w-24 bg-gray-400" />

              {/* 상품명 */}
              <p className="text-center">{item.menu.name}</p>

              {/* 옵션 */}
              <ul className="space-y-1">
                {item.options.map((option) => (
                  <li key={option.name}>
                    {option.name} (+{option.price.toLocaleString()}원) *{" "}
                    {option.count}
                  </li>
                ))}
              </ul>

              {/* 수량 */}
              <div>
                <button
                  onClick={() => decrease(item.id)}
                  disabled={item.quantity <= 1}
                  className="disabled:text-gray-400"
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button onClick={() => increase(item.id)}>+</button>
              </div>

              {/* 소계 */}
              <p>{getItemPrice(item).toLocaleString()}원</p>

              {/* 삭제 버튼 */}
              <button
                onClick={() => removeItem(item.id)}
                aria-label={`${item.menu.name} 삭제`}
                className="text-gray-400"
              >
                ✖️
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* 하단 버튼: 메뉴 추가하기 */}
      <div>
        <button
          onClick={goToMenu}
          className="rounded-lg border border-gray-800"
        >
          메뉴추가하기
        </button>
        <button onClick={goToPayment} className="bg-[#922731] font-bold">
          주문하기
        </button>
      </div>
    </main>
  );
}
