"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CartDraftItem } from "@/app/(shop)/cart/cartOptions";

interface MenuDetailProps {
  menu: {
    id: string | number;
    name: string;
    description: string;
    basePrice: number;
    category: string;
    imageUrl?: string;
  };
  isLoggedIn?: boolean;
  onResetOptions?: () => void;
}

type PattyKey = "chicken" | "beef" | "soy" | "shrimp";

// /cart 페이지와 공유하는 localStorage 키.
// 저장 객체의 필드명(menuId, unitPrice, totalAmount 등) 변경 시 /cart 파싱 로직도 함께 수정해야 함.
const CART_STORAGE_KEY = "kant_burger_cart";

const BREAD_OPTIONS = [
  { id: "basic", label: "기본", price: 0 },
  { id: "rice", label: "라이스", price: 500 },
  { id: "wheat", label: "위트", price: 500 },
  { id: "grain", label: "그레인", price: 500 },
  { id: "honey_oat", label: "허니오트", price: 500 },
] as const;

// 시안 기준 패티 뱃지(이미지 하단) 노출용 상수.
// 동일 패티를 여러 개 담아도 중복 없이 최대 4종만 표시함.
const PATTY_OPTIONS: {
  key: PattyKey;
  label: string;
  price: number;
  badgeSrc: string;
}[] = [
  {
    key: "chicken",
    label: "치킨",
    price: 1000,
    badgeSrc: "/badges/badge_chicken.png",
  },
  {
    key: "beef",
    label: "소고기",
    price: 1000,
    badgeSrc: "/badges/badge_beef.png",
  },
  {
    key: "soy",
    label: "콩고기",
    price: 1000,
    badgeSrc: "/badges/badge_soy.png",
  },
  {
    key: "shrimp",
    label: "쉬림프",
    price: 1000,
    badgeSrc: "/badges/badge_shrimp.png",
  },
];

function resolveMenuBasePattyKey(
  category: string | null | undefined,
): PattyKey | null {
  const value = (category ?? "").trim();
  if (value === "치킨버거" || value === "닭고기" || value === "치킨") {
    return "chicken";
  }
  if (value === "소고기버거" || value === "소고기") {
    return "beef";
  }
  if (value === "콩고기버거" || value === "콩고기") {
    return "soy";
  }
  if (
    value === "씨푸드버거" ||
    value === "쉬림프" ||
    value === "새우" ||
    value === "씨푸드"
  ) {
    return "shrimp";
  }
  return null;
}

const TOPPING_OPTIONS = [
  { id: "cheese", label: "치즈", price: 500 },
  { id: "onion", label: "양파", price: 500 },
  { id: "lettuce", label: "양상추", price: 500 },
  { id: "tomato", label: "토마토", price: 500 },
] as const;

const DRINK_OPTIONS = [
  { id: "cola", label: "콜라", price: 2100 },
  { id: "cider", label: "사이다", price: 2100 },
  { id: "zero_cola", label: "제로 콜라", price: 2100 },
  { id: "zero_cider", label: "제로 사이다", price: 2100 },
] as const;

const SIDE_OPTIONS = [
  { id: "fries", label: "감자튀김", price: 1000 },
  { id: "seasoned_fries", label: "양념감자", price: 1000 },
  { id: "cheese_stick", label: "치즈스틱", price: 1000 },
] as const;

function createZeroMap<T extends string>(
  items: readonly { id: T }[],
): Record<T, number> {
  return items.reduce(
    (acc, item) => {
      acc[item.id] = 0;
      return acc;
    },
    {} as Record<T, number>,
  );
}

export default function MenuDetail({
  menu,
  isLoggedIn = true,
  onResetOptions,
}: MenuDetailProps) {
  const router = useRouter();

  const [breadId, setBreadId] = useState<string>("basic");
  const [patties, setPatties] = useState<Record<PattyKey, number>>({
    chicken: 0,
    beef: 0,
    soy: 0,
    shrimp: 0,
  });
  const [drinks, setDrinks] = useState<Record<string, number>>(() =>
    createZeroMap(DRINK_OPTIONS),
  );
  const [sides, setSides] = useState<Record<string, number>>(() =>
    createZeroMap(SIDE_OPTIONS),
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [isCartModalOpen, setIsCartModalOpen] = useState<boolean>(false);
  const [guestNoticeOpen, setGuestNoticeOpen] = useState<boolean>(false);

  const selectedBread =
    BREAD_OPTIONS.find((item) => item.id === breadId) ?? BREAD_OPTIONS[0];

  const pattyTotal = useMemo(
    () =>
      PATTY_OPTIONS.reduce(
        (sum, item) => sum + (patties[item.key] ?? 0) * item.price,
        0,
      ),
    [patties],
  );

  const drinkTotal = useMemo(
    () =>
      DRINK_OPTIONS.reduce(
        (sum, item) => sum + (drinks[item.id] ?? 0) * item.price,
        0,
      ),
    [drinks],
  );

  const sideTotal = useMemo(
    () =>
      SIDE_OPTIONS.reduce(
        (sum, item) => sum + (sides[item.id] ?? 0) * item.price,
        0,
      ),
    [sides],
  );

  const [toppings, setToppings] = useState<Record<string, number>>(() =>
    createZeroMap(TOPPING_OPTIONS),
  );

  const toppingTotal = useMemo(
    () =>
      TOPPING_OPTIONS.reduce(
        (sum, item) => sum + (toppings[item.id] ?? 0) * item.price,
        0,
      ),
    [toppings],
  );

  const optionTotal =
    selectedBread.price + pattyTotal + toppingTotal + drinkTotal + sideTotal;

  const selectedToppingLines = TOPPING_OPTIONS.filter(
    (item) => (toppings[item.id] ?? 0) > 0,
  );

  const unitPrice = menu.basePrice + optionTotal;
  const totalAmount = unitPrice * quantity;

  // 같은 패티를 2개 이상 추가해도 뱃지는 종류별 1개씩, 최대 4종만 노출
  const basePattyKey = useMemo(
    () => resolveMenuBasePattyKey(menu.category),
    [menu.category],
  );

  // 기본 메뉴 패티 배지를 맨 앞에 두고, 패티 추가 시 중복 없이 최대 4종 노출
  const activePattyBadges = useMemo(() => {
    const result: (typeof PATTY_OPTIONS)[number][] = [];

    if (basePattyKey) {
      const baseOption = PATTY_OPTIONS.find(
        (item) => item.key === basePattyKey,
      );
      if (baseOption) result.push(baseOption);
    }

    for (const option of PATTY_OPTIONS) {
      if (
        (patties[option.key] ?? 0) > 0 &&
        !result.some((r) => r.key === option.key)
      ) {
        result.push(option);
      }
    }

    return result.slice(0, 4);
  }, [basePattyKey, patties]);

  const selectedPattyLines = PATTY_OPTIONS.filter(
    (item) => (patties[item.key] ?? 0) > 0,
  );
  const selectedDrinkLines = DRINK_OPTIONS.filter(
    (item) => (drinks[item.id] ?? 0) > 0,
  );
  const selectedSideLines = SIDE_OPTIONS.filter(
    (item) => (sides[item.id] ?? 0) > 0,
  );

  const adjustCount = (
    setter: React.Dispatch<React.SetStateAction<Record<string, number>>>,
    key: string,
    delta: number,
  ) => {
    setter((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] ?? 0) + delta),
    }));
  };

  const adjustPattyCount = (key: PattyKey, delta: number) => {
    setPatties((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] ?? 0) + delta),
    }));
  };

  // 현재 상세페이지의 선택 폼(옵션·수량·주문 내역)만 초기화함.
  // 이미 localStorage(kant_burger_cart)에 저장된 장바구니 내역은 건드리지 않음.
  const resetSelectionState = () => {
    setBreadId("basic");
    setPatties({ chicken: 0, beef: 0, soy: 0, shrimp: 0 });
    setToppings(createZeroMap(TOPPING_OPTIONS));
    setDrinks(createZeroMap(DRINK_OPTIONS));
    setSides(createZeroMap(SIDE_OPTIONS));
    setQuantity(1);
    onResetOptions?.();
  };

  // 장바구니 저장 시점: '장바구니 담기' 버튼 클릭 직후 호출됨.
  // (기존 '동일 메뉴 추가' 기능은 기획 변경으로 제거됨)
  const persistToCart = () => {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    const currentCart = raw ? JSON.parse(raw) : [];

    const nextItem: CartDraftItem = {
      menuId: Number(menu.id),
      name: menu.name,
      price: menu.basePrice,
      imageUrl: menu.imageUrl,
      bread: selectedBread,
      pattyCounts: patties,
      drinkCounts: drinks,
      sideCounts: sides,
      quantity,
      totalAmount,
    };

    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([...currentCart, nextItem]),
    );
  };

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      setGuestNoticeOpen(true);
      return;
    }

    persistToCart();
    setIsCartModalOpen(true);
  };

  const handleGoToMenuList = () => {
    resetSelectionState();
    setIsCartModalOpen(false);
    router.push("/menu");
  };

  // '확인' 클릭 시 장바구니로 자동 이동하지 않고 폼만 비움.
  // 장바구니 이동은 우측 하단 장바구니 아이콘(또는 상단 헤더) 클릭으로 유도함.
  const handleConfirmModal = () => {
    resetSelectionState();
    setIsCartModalOpen(false);
  };

  return (
    <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* 좌측: 이미지, 메뉴명, 설명, 선택된 패티 뱃지(최대 4종 중복 제거) */}
      <div className="flex flex-col items-center lg:col-span-5">
        <div className="flex aspect-4/3 w-full items-center justify-center overflow-hidden bg-neutral-200">
          {menu.imageUrl ? (
            <img
              src={menu.imageUrl}
              alt={menu.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-sm text-neutral-500">이미지 준비 중</span>
          )}
        </div>

        <h1 className="mt-5 text-2xl font-bold text-neutral-900">
          {menu.name}
        </h1>
        {menu.description && (
          <p className="mt-2 text-center text-sm text-neutral-600">
            {menu.description}
          </p>
        )}

        {activePattyBadges.length > 0 && (
          <div className="mt-4 flex items-center justify-center gap-3">
            {activePattyBadges.map((badge) => (
              <img
                key={badge.key}
                src={badge.badgeSrc}
                alt={`${badge.label} 패티`}
                className="h-9 w-9 rounded-full object-cover"
              />
            ))}
          </div>
        )}
      </div>

      {/* 우측: 옵션 -> 수량 -> 주문 내역 -> 총 금액 -> CTA */}
      <div className="flex flex-col gap-5 lg:col-span-7">
        {/* 1. 옵션 영역 */}
        <div className="space-y-4">
          {/* 빵 선택 */}
          <div className="rounded-md border border-neutral-200 p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="font-bold text-neutral-900">빵부터 맛있게</span>
              <span className="text-xs font-semibold text-[#7c1d1d]">
                (필수)
              </span>
              <span className="text-xs text-neutral-400">택 1</span>
            </div>
            <div className="grid grid-cols-2 gap-y-2.5 sm:grid-cols-3">
              {BREAD_OPTIONS.map((option) => {
                const isSelected = breadId === option.id;
                return (
                  <label
                    key={option.id}
                    htmlFor={`bread-${option.id}`}
                    className="flex cursor-pointer items-center gap-2 text-sm text-neutral-900"
                  >
                    <input
                      id={`bread-${option.id}`}
                      type="radio"
                      name="bread"
                      value={option.id}
                      checked={isSelected}
                      onChange={(e) => setBreadId(e.target.value)}
                      className="h-4 w-4 cursor-pointer accent-[#7c1d1d]"
                    />
                    <span
                      className={
                        isSelected ? "font-semibold text-[#7c1d1d]" : ""
                      }
                    >
                      {option.label}
                      {option.price > 0
                        ? ` (+${option.price.toLocaleString()}원)`
                        : ""}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 패티 추가 */}
          <div className="rounded-md border border-neutral-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold text-neutral-900">
                푸짐하게 패티 추가
              </span>
              <span className="text-sm font-semibold text-[#7c1d1d]">
                +{pattyTotal.toLocaleString()}원
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PATTY_OPTIONS.map((option) => {
                const count = patties[option.key] ?? 0;
                return (
                  <div
                    key={option.key}
                    className="flex items-center justify-between"
                  >
                    <span
                      className={`text-sm ${
                        count > 0
                          ? "font-semibold text-[#7c1d1d]"
                          : "text-neutral-800"
                      }`}
                    >
                      {option.label} (+{option.price.toLocaleString()}원)
                    </span>
                    <div className="flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => adjustPattyCount(option.key, -1)}
                        className="cursor-pointer select-none px-2.5 py-1 text-xs transition hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-xs font-medium">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustPattyCount(option.key, 1)}
                        className="cursor-pointer select-none px-2.5 py-1 text-xs transition hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. 옵션 박스 (패티 추가 div 뒤, 음료 추가 div 앞) */}
          <div className="rounded-md border border-neutral-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold text-neutral-900">야채토핑 추가</span>
              <span className="text-sm font-semibold text-[#7c1d1d]">
                +{toppingTotal.toLocaleString()}원
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TOPPING_OPTIONS.map((option) => {
                const count = toppings[option.id] ?? 0;
                return (
                  <div
                    key={option.id}
                    className="flex items-center justify-between"
                  >
                    <span
                      className={`text-sm ${
                        count > 0
                          ? "font-semibold text-[#7c1d1d]"
                          : "text-neutral-800"
                      }`}
                    >
                      {option.label} (+{option.price.toLocaleString()}원)
                    </span>
                    <div className="flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => adjustCount(setToppings, option.id, -1)}
                        className="cursor-pointer select-none hover:bg-neutral-100 active:bg-neutral-200 px-2.5 py-1 text-xs transition"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-xs font-medium">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCount(setToppings, option.id, 1)}
                        className="cursor-pointer select-none px-2.5 py-1 text-xs transition hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 음료 추가 */}
          <div className="rounded-md border border-neutral-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold text-neutral-900">
                시원한 음료 추가
              </span>
              <span className="text-sm font-semibold text-[#7c1d1d]">
                +{drinkTotal.toLocaleString()}원
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DRINK_OPTIONS.map((option) => {
                const count = drinks[option.id] ?? 0;
                return (
                  <div
                    key={option.id}
                    className="flex items-center justify-between"
                  >
                    <span
                      className={`text-sm ${
                        count > 0
                          ? "font-semibold text-[#7c1d1d]"
                          : "text-neutral-800"
                      }`}
                    >
                      {option.label}
                      {option.price > 0
                        ? ` (+${option.price.toLocaleString()}원)`
                        : ""}
                    </span>
                    <div className="flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => adjustCount(setDrinks, option.id, -1)}
                        className="cursor-pointer select-none px-2.5 py-1 text-xs transition hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-xs font-medium">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCount(setDrinks, option.id, 1)}
                        className="px-2.5 py-1 text-xs cursor-pointer select-none transition hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 사이드 추가 */}
          <div className="rounded-md border border-neutral-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold text-neutral-900">사이드 추가</span>
              <span className="text-sm font-semibold text-[#7c1d1d]">
                {sideTotal.toLocaleString()}원
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SIDE_OPTIONS.map((option) => {
                const count = sides[option.id] ?? 0;
                return (
                  <div
                    key={option.id}
                    className="flex items-center justify-between"
                  >
                    <span
                      className={`text-sm ${
                        count > 0
                          ? "font-semibold text-[#7c1d1d]"
                          : "text-neutral-800"
                      }`}
                    >
                      {option.label} (+{option.price.toLocaleString()}원)
                    </span>
                    <div className="flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => adjustCount(setSides, option.id, -1)}
                        className="px-2.5 py-1 text-xs transition cursor-pointer select-none hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-xs font-medium">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCount(setSides, option.id, 1)}
                        className="px-2.5 py-1 text-xs transition cursor-pointer select-none hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. 수량 컨트롤 (주문 내역 바로 위) */}
        <div className="flex items-center justify-between border-y border-neutral-200 px-4 py-3">
          <span className="font-semibold text-neutral-900">수량</span>
          <div className="flex items-center border border-neutral-300">
            <button
              type="button"
              onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              className="cursor-pointer select-none px-3 py-1 text-sm transition hover:bg-neutral-100 active:bg-neutral-200"
              aria-label="수량 감소"
            >
              -
            </button>
            <span className="min-w-10 text-center text-sm font-medium">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((prev) => prev + 1)}
              className="cursor-pointer select-none px-3 py-1 text-sm transition hover:bg-neutral-100 active:bg-neutral-200"
              aria-label="수량 증가"
            >
              +
            </button>
          </div>
        </div>

        {/* 3. 주문 내역 */}
        <div className="space-y-2 bg-neutral-100 p-5 text-sm">
          <h3 className="font-bold text-neutral-900">주문 내역</h3>
          <div className="flex items-center justify-between border-b border-neutral-300 pb-2 font-semibold">
            <span>
              {menu.name}
              {quantity > 1 ? ` × ${quantity}` : ""}
            </span>
            <span>{(menu.basePrice * quantity).toLocaleString()}원</span>
          </div>

          {selectedBread.price > 0 && (
            <div className="flex items-center justify-between text-neutral-700">
              <span>
                빵 선택 ({selectedBread.label}
                {quantity > 1 ? ` × ${quantity}` : ""})
              </span>
              <span>
                +{(selectedBread.price * quantity).toLocaleString()}원
              </span>
            </div>
          )}

          {selectedPattyLines.length > 0 && (
            <div className="flex items-center justify-between text-neutral-700">
              <span>
                패티 추가 (
                {selectedPattyLines
                  .map(
                    (item) =>
                      `${item.label}(+${item.price.toLocaleString()}원) * ${(patties[item.key] ?? 0) * quantity}`,
                  )
                  .join(", ")}
                )
              </span>
              <span>{(pattyTotal * quantity).toLocaleString()}원</span>
            </div>
          )}

          {selectedToppingLines.length > 0 && (
            <div className="flex items-center justify-between text-neutral-700">
              <span>
                토핑 추가 (
                {selectedToppingLines
                  .map(
                    (item) =>
                      `${item.label} * ${(toppings[item.id] ?? 0) * quantity}`,
                  )
                  .join(", ")}
                )
              </span>
              <span>{(toppingTotal * quantity).toLocaleString()}원</span>
            </div>
          )}

          {selectedDrinkLines.length > 0 && (
            <div className="flex items-center justify-between text-neutral-700">
              <span>
                음료 추가 (
                {selectedDrinkLines
                  .map(
                    (item) =>
                      `${item.label} * ${(drinks[item.id] ?? 0) * quantity}`,
                  )
                  .join(", ")}
                )
              </span>
              <span>{(drinkTotal * quantity).toLocaleString()}원</span>
            </div>
          )}

          {selectedSideLines.length > 0 && (
            <div className="flex items-center justify-between text-neutral-700">
              <span>
                사이드 추가 (
                {selectedSideLines
                  .map(
                    (item) =>
                      `${item.label} * ${(sides[item.id] ?? 0) * quantity}`,
                  )
                  .join(", ")}
                )
              </span>
              <span>{(sideTotal * quantity).toLocaleString()}원</span>
            </div>
          )}
        </div>

        {/* 4. 총 주문 금액 */}
        <div className="flex items-center justify-between px-1">
          <span className="text-lg font-bold text-neutral-900">
            총 주문 금액
          </span>
          <span className="text-2xl font-extrabold text-neutral-900">
            {totalAmount.toLocaleString()}원
          </span>
        </div>

        {/* 5. 하단 CTA */}
        <div className="flex items-center justify-end gap-5 pt-2">
          <button
            type="button"
            onClick={handleAddToCart}
            className="w-72 rounded-md bg-[#7c1d1d] px-6 py-3.5 text-base font-semibold text-white transition hover:bg-[#651717]"
          >
            장바구니 담기
          </button>

          <button
            type="button"
            onClick={() => router.push("/cart")}
            aria-label="장바구니로 이동"
            className="rounded-md p-2 text-2xl transition hover:bg-neutral-100"
          >
            🛒
          </button>
        </div>
      </div>

      {/* 6. 장바구니 담김 확인 모달 */}
      {isCartModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl border border-neutral-800 bg-white px-8 py-10 shadow-lg">
            <p className="mb-8 text-center text-lg font-bold text-neutral-900">
              {menu.name} 이(가) 장바구니에 담겼습니다.
            </p>

            <div className="grid grid-cols-2 gap-5">
              <button
                type="button"
                onClick={handleGoToMenuList}
                className="rounded-md bg-[#7c1d1d] px-5 py-3.5 text-base font-semibold text-white transition hover:bg-[#651717]"
              >
                메뉴 목록 가기
              </button>
              <button
                type="button"
                onClick={handleConfirmModal}
                className="rounded-md bg-[#7c1d1d] px-5 py-3.5 text-base font-semibold text-white transition hover:bg-[#651717]"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 비로그인 안내 모달 */}
      {guestNoticeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          {/* 팝업 박스: 안쪽 클릭은 닫히지 않게 막음 */}
          <div
            role="dialog"
            aria-modal="true"
            className="w-80 rounded-lg bg-white p-6 text-center shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[16px] font-bold text-black">
              {menu.name}이(가) 장바구니에 임시로 담겼습니다.
            </p>
            <button
              type="button"
              onClick={() => setGuestNoticeOpen(false)}
              className="rounded-md bg-[#7c1d1d] px-6 py-2.5 text-sm font-semibold text-white"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
