"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  PATTY_OPTIONS,
  DRINK_OPTIONS,
  SIDE_OPTIONS,
  CART_STORAGE_KEY,
  type CartDraftItem,
} from "@/app/(shop)/cart/cartOptions";

// 옵션 이름(또는 키워드)으로 cartOptions.ts의 id를 찾는 헬퍼
function normalizeOptionName(name: string): string {
  return name.replace(/\s+/g, "").toLowerCase();
}

function mapCountsToDraftIds(
  items: MenuOptionItem[],
  counts: Record<number, number>,
  staticOptions: readonly { id: string; label: string }[],
): Record<string, number> {
  const result: Record<string, number> = {};

  for (const item of items) {
    const count = counts[item.id] ?? 0;
    if (count <= 0) continue;

    const normalizedItemName = normalizeOptionName(item.name);
    const matched = staticOptions.find((opt) => {
      const normalizedLabel = normalizeOptionName(opt.label);
      return (
        normalizedItemName === normalizedLabel ||
        normalizedItemName.includes(normalizedLabel) ||
        normalizedLabel.includes(normalizedItemName)
      );
    });

    if (matched) {
      result[matched.id] = (result[matched.id] ?? 0) + count;
    }
  }

  return result;
}

export interface MenuOptionItem {
  id: number;
  name: string;
  price: number;
  category: string | null;
  menu_type: string;
}

export type OptionGroupKey = "bread" | "patty" | "topping" | "drink" | "side";

interface MenuDetailProps {
  menu: {
    id: string | number;
    name: string;
    description: string;
    basePrice: number;
    category: string;
    imageUrl?: string;
  };
  optionGroups: Record<OptionGroupKey, MenuOptionItem[]>;
  isLoggedIn?: boolean;
  onResetOptions?: () => void;
}

type PattyKey = "chicken" | "beef" | "soy" | "shrimp";

const PATTY_BADGE_MAP: Record<PattyKey, { label: string; badgeSrc: string }> = {
  chicken: { label: "치킨", badgeSrc: "/badges/badge_chicken.png" },
  beef: { label: "소고기", badgeSrc: "/badges/badge_beef.png" },
  soy: { label: "콩고기", badgeSrc: "/badges/badge_soy.png" },
  shrimp: { label: "쉬림프", badgeSrc: "/badges/badge_shrimp.png" },
};

function resolvePattyKey(value: string | null | undefined): PattyKey | null {
  const v = (value ?? "").trim();
  if (v === "치킨버거" || v === "닭고기" || v === "치킨") return "chicken";
  if (v === "소고기버거" || v === "소고기") return "beef";
  if (v === "콩고기버거" || v === "콩고기") return "soy";
  if (v === "씨푸드버거" || v === "쉬림프" || v === "새우" || v === "씨푸드") {
    return "shrimp";
  }
  return null;
}

function createZeroMap(
  items: readonly { id: number }[],
): Record<number, number> {
  return items.reduce<Record<number, number>>((acc, item) => {
    acc[item.id] = 0;
    return acc;
  }, {});
}

export default function MenuDetail({
  menu,
  optionGroups,
  isLoggedIn = true,
  onResetOptions,
}: MenuDetailProps) {
  const router = useRouter();
  const pathname = usePathname();

  const breadOptions = optionGroups.bread ?? [];
  const pattyOptions = optionGroups.patty ?? [];
  const toppingOptions = optionGroups.topping ?? [];
  const drinkOptions = optionGroups.drink ?? [];
  const sideOptions = optionGroups.side ?? [];

  const [breadId, setBreadId] = useState<number>(
    () => breadOptions[0]?.id ?? 0,
  );
  const [patties, setPatties] = useState<Record<number, number>>(() =>
    createZeroMap(pattyOptions),
  );
  const [toppings, setToppings] = useState<Record<number, number>>(() =>
    createZeroMap(toppingOptions),
  );
  const [drinks, setDrinks] = useState<Record<number, number>>(() =>
    createZeroMap(drinkOptions),
  );
  const [sides, setSides] = useState<Record<number, number>>(() =>
    createZeroMap(sideOptions),
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [isCartModalOpen, setIsCartModalOpen] = useState<boolean>(false);
  const [guestNoticeOpen, setGuestNoticeOpen] = useState<boolean>(false);

  const selectedBread =
    breadOptions.find((item) => item.id === breadId) ?? breadOptions[0];

  const sumGroup = (items: MenuOptionItem[], counts: Record<number, number>) =>
    items.reduce((sum, item) => sum + (counts[item.id] ?? 0) * item.price, 0);

  const pattyTotal = useMemo(
    () => sumGroup(pattyOptions, patties),
    [pattyOptions, patties],
  );
  const toppingTotal = useMemo(
    () => sumGroup(toppingOptions, toppings),
    [toppingOptions, toppings],
  );
  const drinkTotal = useMemo(
    () => sumGroup(drinkOptions, drinks),
    [drinkOptions, drinks],
  );
  const sideTotal = useMemo(
    () => sumGroup(sideOptions, sides),
    [sideOptions, sides],
  );

  const breadPrice = selectedBread?.price ?? 0;
  const optionTotal =
    breadPrice + pattyTotal + toppingTotal + drinkTotal + sideTotal;
  const unitPrice = menu.basePrice + optionTotal;
  const totalAmount = unitPrice * quantity;

  const basePattyKey = useMemo(
    () => (Number(menu.id) === 54 ? null : resolvePattyKey(menu.category)),
    [menu.id, menu.category],
  );

  const activePattyBadges = useMemo(() => {
    const keys: PattyKey[] = [];
    if (basePattyKey) keys.push(basePattyKey);

    for (const item of pattyOptions) {
      if ((patties[item.id] ?? 0) > 0) {
        const key =
          resolvePattyKey(item.category) ?? resolvePattyKey(item.name);
        if (key && !keys.includes(key)) keys.push(key);
      }
    }

    return keys.slice(0, 4).map((key) => ({ key, ...PATTY_BADGE_MAP[key] }));
  }, [basePattyKey, pattyOptions, patties]);

  const selectedPattyLines = pattyOptions.filter(
    (item) => (patties[item.id] ?? 0) > 0,
  );
  const selectedToppingLines = toppingOptions.filter(
    (item) => (toppings[item.id] ?? 0) > 0,
  );
  const selectedDrinkLines = drinkOptions.filter(
    (item) => (drinks[item.id] ?? 0) > 0,
  );
  const selectedSideLines = sideOptions.filter(
    (item) => (sides[item.id] ?? 0) > 0,
  );

  const adjustCount = (
    setter: React.Dispatch<React.SetStateAction<Record<number, number>>>,
    id: number,
    delta: number,
  ) => {
    setter((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
  };

  const resetSelectionState = () => {
    setBreadId(breadOptions[0]?.id ?? 0);
    setPatties(createZeroMap(pattyOptions));
    setToppings(createZeroMap(toppingOptions));
    setDrinks(createZeroMap(drinkOptions));
    setSides(createZeroMap(sideOptions));
    setQuantity(1);
    onResetOptions?.();
  };
  useEffect(() => {
    resetSelectionState();
    setIsCartModalOpen(false);
    setGuestNoticeOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, menu.id]);

  const persistToCart = () => {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    let currentCart: CartDraftItem[] = [];
    try {
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) currentCart = parsed;
    } catch {
      currentCart = [];
    }

    const isBasicBread =
      !selectedBread ||
      selectedBread.price === 0 ||
      selectedBread.name.includes("기본");

    const nextItem = {
      menuId: Number(menu.id),
      name: menu.name,
      price: menu.basePrice,
      imageUrl: menu.imageUrl,
      bread: selectedBread
        ? {
            id: isBasicBread ? "basic" : String(selectedBread.id),
            label: selectedBread.name,
            price: selectedBread.price,
          }
        : undefined,
      pattyCounts: mapCountsToDraftIds(pattyOptions, patties, PATTY_OPTIONS),
      toppingCounts: toppings, // CartContext 미수정 시 화면/합계에는 미반영
      drinkCounts: mapCountsToDraftIds(drinkOptions, drinks, DRINK_OPTIONS),
      sideCounts: mapCountsToDraftIds(sideOptions, sides, SIDE_OPTIONS),
      quantity,
      totalAmount,
    } as CartDraftItem;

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

  const handleConfirmModal = () => {
    resetSelectionState();
    setIsCartModalOpen(false);
  };

  return (
    <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* 좌측 */}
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

      {/* 우측 */}
      <div className="flex flex-col gap-5 lg:col-span-7">
        <div className="space-y-4">
          {/* 빵 */}
          <div className="rounded-md border border-neutral-200 p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="font-bold text-neutral-900">빵부터 맛있게</span>
              <span className="text-xs font-semibold text-[#7c1d1d]">
                (필수)
              </span>
              <span className="text-xs text-neutral-400">택 1</span>
            </div>
            <div className="grid grid-cols-2 gap-y-2.5 sm:grid-cols-3">
              {breadOptions.map((option) => {
                const isSelected = selectedBread?.id === option.id;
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
                      onChange={() => setBreadId(option.id)}
                      className="h-4 w-4 cursor-pointer accent-[#7c1d1d]"
                    />
                    <span
                      className={
                        isSelected ? "font-semibold text-[#7c1d1d]" : ""
                      }
                    >
                      {option.name}
                      {option.price > 0
                        ? ` (+${option.price.toLocaleString()}원)`
                        : ""}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 패티 */}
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
              {pattyOptions.map((option) => {
                const count = patties[option.id] ?? 0;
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
                      {option.name} (+{option.price.toLocaleString()}원)
                    </span>
                    <div className="flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => adjustCount(setPatties, option.id, -1)}
                        className="cursor-pointer select-none px-2.5 py-1 text-xs transition hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-xs font-medium">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCount(setPatties, option.id, 1)}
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

          {/* 야채토핑 */}
          <div className="rounded-md border border-neutral-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold text-neutral-900">야채토핑 추가</span>
              <span className="text-sm font-semibold text-[#7c1d1d]">
                +{toppingTotal.toLocaleString()}원
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {toppingOptions.map((option) => {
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
                      {option.name} (+{option.price.toLocaleString()}원)
                    </span>
                    <div className="flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => adjustCount(setToppings, option.id, -1)}
                        className="cursor-pointer select-none px-2.5 py-1 text-xs transition hover:bg-neutral-100 active:bg-neutral-200"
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

          {/* 음료 */}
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
              {drinkOptions.map((option) => {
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
                      {option.name}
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

          {/* 사이드 */}
          <div className="rounded-md border border-neutral-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold text-neutral-900">사이드 추가</span>
              <span className="text-sm font-semibold text-[#7c1d1d]">
                +{sideTotal.toLocaleString()}원
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {sideOptions.map((option) => {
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
                      {option.name} (+{option.price.toLocaleString()}원)
                    </span>
                    <div className="flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => adjustCount(setSides, option.id, -1)}
                        className="cursor-pointer select-none px-2.5 py-1 text-xs transition hover:bg-neutral-100 active:bg-neutral-200"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-xs font-medium">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCount(setSides, option.id, 1)}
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
        </div>

        {/* 수량 */}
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

        {/* 주문 내역 */}
        <div className="space-y-2 bg-neutral-100 p-5 text-sm">
          <h3 className="font-bold text-neutral-900">주문 내역</h3>
          <div className="flex items-center justify-between border-b border-neutral-300 pb-2 font-semibold">
            <span>
              {menu.name}
              {quantity > 1 ? ` × ${quantity}` : ""}
            </span>
            <span>{(menu.basePrice * quantity).toLocaleString()}원</span>
          </div>

          {selectedBread && selectedBread.price > 0 && (
            <div className="flex items-center justify-between text-neutral-700">
              <span>
                빵 선택 ({selectedBread.name}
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
                      `${item.name}(+${item.price.toLocaleString()}원) * ${(patties[item.id] ?? 0) * quantity}`,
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
                      `${item.name} * ${(toppings[item.id] ?? 0) * quantity}`,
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
                      `${item.name} * ${(drinks[item.id] ?? 0) * quantity}`,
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
                      `${item.name} * ${(sides[item.id] ?? 0) * quantity}`,
                  )
                  .join(", ")}
                )
              </span>
              <span>{(sideTotal * quantity).toLocaleString()}원</span>
            </div>
          )}
        </div>

        {/* 총 금액 */}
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

      {/* 7. 비로그인 안내 모달 */}
      {guestNoticeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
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
              className="mt-4 rounded-md bg-[#7c1d1d] px-6 py-2.5 text-sm font-semibold text-white"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
