"use client";

// 다른 페이지로 이동시키는 next.js 도구 (결제, 메뉴 페이지 이동용)
import { useRouter } from "next/navigation";
// 타입과 데이터 가져오기
import type { CartItem } from "@/app/(shop)/cart/types";
import { useCart, getItemPrice, getTotal, MAX_QUANTITY } from "./CartContext";
import { useEffect } from "react";
import QuantityInput from "./QuantityInput";

// 장바구니 페이지 컴포넌트
export default function CartPage() {
  // 페이지 이동 도구 준비
  const router = useRouter();

  // 장바구니 데이터
  const {
    cart,
    isLoaded,
    reloadCart,
    increase,
    decrease,
    setQuantity,
    removeItem,
    clearCart,
  } = useCart();

  // 총 금액
  const total = getTotal(cart);

  // 총 수량
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  // 장바구니 비었음
  const isEmpty = cart.length === 0;

  useEffect(() => {
    reloadCart();
  }, []);

  // 메뉴 페이지로 이동
  const goToMenu = () => router.push("/");

  // 결제 페이지로 이동
  const goToPayment = () => router.push("/payment");

  // 표의 칸 구조
  const GRID_COLS =
    "grid grid-cols-[100px_1fr_1.5fr_140px_120px_60px] items-center gap-4 px-4";

  // 장바구니가 있을 때
  return (
    <main className="mx-auto w-full max-w-content py-10">
      <h1 className="text-3xl">장바구니</h1>
      {isEmpty && (
        <p className="mt-4 text-center text-2xl font-bold text-[#922731]">
          장바구니가 비어 있습니다.
        </p>
      )}
      <section>
        <div className="flex justify-between bg-gray-100 px-8 py-4">
          <h2 className="font-bold text-black">주문 내역</h2>
          <button
            onClick={clearCart}
            className="text-gray-700 text-sm border p-1 border-gray-300"
          >
            전체삭제
          </button>
        </div>

        <div
          className={` ${GRID_COLS} items-center gap-4 border-b px-4 py-4 text-center text-sm font-bold`}
        >
          <span className="col-span-2">상품 정보</span>
          <span>옵션</span>
          <span>수량</span>
          <span>소계</span>
          <span>삭제</span>
        </div>

        <ul className="min-h-40">
          {cart.map((item) => (
            <li
              key={item.id}
              className={`${GRID_COLS} grid grid-cols-[100px_1fr_1.5fr_140px_120px_40px] items-center gap-4 border-b px-4 py-4 text-sm last:border-b-0`}
            >
              {/* 상품 이미지 */}
              {item.menu.image ? (
                <img
                  src={item.menu.image}
                  alt={item.menu.name}
                  className="h-24 w-24 object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="h-24 w-24 bg-gray-400" />
              )}

              {/* 상품명 */}
              <p className="font-bold">{item.menu.name}</p>

              {/* 옵션 */}
              {item.options.length > 0 ? (
                <ul className="space-y-1 text-center">
                  {item.options.map((option) => (
                    <li key={option.name}>
                      {option.name} (+{option.price.toLocaleString()}원) *{" "}
                      {option.count}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-400 text-center">옵션 없음</p>
              )}

              {/* 수량 */}
              <div className="mx-auto flex w-28 items-center justify-between rounded-full border px-4 py-2">
                <button
                  onClick={() => decrease(item.id)}
                  disabled={item.quantity <= 1}
                  className="disabled:text-gray-400"
                >
                  -
                </button>

                <QuantityInput
                  key={item.quantity}
                  value={item.quantity}
                  onChange={(n) => setQuantity(item.id, n)}
                />
                <button
                  onClick={() => increase(item.id)}
                  disabled={item.quantity >= MAX_QUANTITY}
                  className="disabled:text-gray-300"
                >
                  +
                </button>
              </div>

              {/* 소계 */}
              <p className="text-center">
                {getItemPrice(item).toLocaleString()}원
              </p>

              {/* 삭제 버튼 */}
              <button onClick={() => removeItem(item.id)}>✖️</button>
            </li>
          ))}
        </ul>
      </section>

      {/* 총 합계 */}
      <div
        className={`${GRID_COLS} border-t border-gray-800 py-6 ${
          isEmpty ? "" : "bg-gray-100"
        }`}
      >
        <span className="col-span-3 pl-8 text-xl font-bold">총 합계</span>

        <span className="text-center text-xl font-bold">{totalQuantity}개</span>

        <span className="text-center text-xl font-bold">
          {total.toLocaleString()}원
        </span>

        <span />
      </div>

      {/* 하단 버튼: 메뉴 추가하기 */}
      <div className="mt-16 flex justify-between">
        {isEmpty ? (
          <button
            onClick={goToMenu}
            className="w-80 cursor-pointer rounded-lg bg-[#922731] py-5 font-bold text-white"
          >
            메뉴 담기
          </button>
        ) : (
          <>
            <button
              onClick={goToMenu}
              className="w-80 cursor-pointer rounded-lg border border-gray-800 py-5"
            >
              메뉴 추가하기
            </button>
            <button
              onClick={goToPayment}
              className="w-80 cursor-pointer rounded-lg bg-[#922731] py-5 font-bold text-white"
            >
              주문하기
            </button>
          </>
        )}
      </div>
    </main>
  );
}
