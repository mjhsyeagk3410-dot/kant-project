"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Menu } from "@/types/menu";

type MenuDetailProps = {
  menu: Menu & { description?: string | null };
  isLoggedIn?: boolean;
};

type BreadOption = {
  id: string;
  label: string;
  price: number;
};

type StepperOption = {
  id: string;
  label: string;
  price: number;
};

const BREAD_OPTIONS: BreadOption[] = [
  { id: "basic", label: "기본", price: 0 },
  { id: "rice", label: "라이스", price: 500 },
  { id: "wheat", label: "위트", price: 500 },
  { id: "grain", label: "그레인", price: 500 },
  { id: "honey-oat", label: "허니오트", price: 500 },
];

const PATTY_OPTIONS: StepperOption[] = [
  { id: "chicken", label: "치킨", price: 1000 },
  { id: "beef", label: "소고기", price: 1000 },
  { id: "shrimp", label: "쉬림프", price: 1000 },
  { id: "soy", label: "콩고기", price: 1000 },
];

const PATTY_BADGE_SRC: Record<string, string> = {
  chicken: "/badges/badge_chicken.png",
  beef: "/badges/badge_beef.png",
  soy: "/badges/badge_soy.png",
  shrimp: "/badges/badge_shrimp.png",
};

const DRINK_OPTIONS: StepperOption[] = [
  { id: "cola", label: "콜라", price: 0 },
  { id: "zero-cola", label: "제로 콜라", price: 500 },
  { id: "cider", label: "사이다", price: 0 },
  { id: "zero-cider", label: "제로 사이다", price: 500 },
];

const SIDE_OPTIONS: StepperOption[] = [
  { id: "fries", label: "감자튀김", price: 1000 },
  { id: "seasoned-fries", label: "양념감자", price: 1000 },
  { id: "cheese-stick", label: "치즈스틱", price: 1000 },
];

function createZeroCounts(items: StepperOption[]): Record<string, number> {
  return Object.fromEntries(items.map((item) => [item.id, 0]));
}

const CART_STORAGE_KEY = "kant_burger_cart";

type CartDraftItem = {
  menuId: Menu["id"];
  name: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
  bread: BreadOption;
  pattyCounts: Record<string, number>;
  drinkCounts: Record<string, number>;
  sideCounts: Record<string, number>;
  totalAmount: number;
};

function appendCartItem(item: CartDraftItem) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    const parsed: CartDraftItem[] = raw ? JSON.parse(raw) : [];
    const safeList = Array.isArray(parsed) ? parsed : [];
    safeList.push(item);
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(safeList));
  } catch {
    // 스토리지 접근 실패 시 데모 흐름은 막지 않음
  }
}

export default function MenuDetail({
  menu,
  isLoggedIn = false,
}: MenuDetailProps) {
  const router = useRouter();
  const [showCartPopup, setShowCartPopup] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedBreadId, setSelectedBreadId] = useState<string>("basic");
  const [pattyCounts, setPattyCounts] = useState<Record<string, number>>(() =>
    createZeroCounts(PATTY_OPTIONS),
  );
  const [drinkCounts, setDrinkCounts] = useState<Record<string, number>>(() =>
    createZeroCounts(DRINK_OPTIONS),
  );
  const [sideCounts, setSideCounts] = useState<Record<string, number>>(() =>
    createZeroCounts(SIDE_OPTIONS),
  );

  const [guestNoticeTarget, setGuestNoticeTarget] = useState<
    "same" | "cart" | null
  >(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetOptionsToDefault = () => {
    setQuantity(1);
    setSelectedBreadId("basic");
    setPattyCounts(createZeroCounts(PATTY_OPTIONS));
    setDrinkCounts(createZeroCounts(DRINK_OPTIONS));
    setSideCounts(createZeroCounts(SIDE_OPTIONS));
  };

  const updateStepper = (
    setter: React.Dispatch<React.SetStateAction<Record<string, number>>>,
    id: string,
    delta: number,
  ) => {
    setter((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
  };

  const selectedBread =
    BREAD_OPTIONS.find((b) => b.id === selectedBreadId) ?? BREAD_OPTIONS[0];

  const calculations = useMemo(() => {
    const sumItems = (items: StepperOption[], counts: Record<string, number>) =>
      items.reduce((acc, item) => acc + item.price * (counts[item.id] ?? 0), 0);

    const pattySubtotal = sumItems(PATTY_OPTIONS, pattyCounts);
    const drinkSubtotal = sumItems(DRINK_OPTIONS, drinkCounts);
    const sideSubtotal = sumItems(SIDE_OPTIONS, sideCounts);

    const baseTotal = menu.price * quantity;
    const breadTotal = selectedBread.price * quantity;
    const totalAmount =
      baseTotal + breadTotal + pattySubtotal + drinkSubtotal + sideSubtotal;

    const selectedPatties = PATTY_OPTIONS.filter(
      (item) => (pattyCounts[item.id] ?? 0) > 0,
    );
    const selectedDrinks = DRINK_OPTIONS.filter(
      (item) => (drinkCounts[item.id] ?? 0) > 0,
    );
    const selectedSides = SIDE_OPTIONS.filter(
      (item) => (sideCounts[item.id] ?? 0) > 0,
    );

    return {
      pattySubtotal,
      drinkSubtotal,
      sideSubtotal,
      baseTotal,
      totalAmount,
      selectedPatties,
      selectedDrinks,
      selectedSides,
    };
  }, [
    menu.price,
    quantity,
    selectedBread,
    pattyCounts,
    drinkCounts,
    sideCounts,
  ]);

  // 추가된 패티 종류만 중복 없이 추출 (최대 4개)
  const activePattyBadges = useMemo(() => {
    return PATTY_OPTIONS.filter((item) => (pattyCounts[item.id] ?? 0) > 0).map(
      (item) => ({
        id: item.id,
        label: item.label,
        src: PATTY_BADGE_SRC[item.id],
      }),
    );
  }, [pattyCounts]);

  const buildCartDraft = (): CartDraftItem => ({
    menuId: menu.id,
    name: menu.name,
    price: menu.price,
    imageUrl: menu.image_url,
    quantity,
    bread: selectedBread,
    pattyCounts,
    drinkCounts,
    sideCounts,
    totalAmount: calculations.totalAmount,
  });

  const handleSameMenuAdd = () => {
    setFeedbackMessage(null);
    if (!isLoggedIn) {
      setGuestNoticeTarget("same");
      return;
    }
    setGuestNoticeTarget(null);
    appendCartItem(buildCartDraft());
    resetOptionsToDefault();
    setFeedbackMessage(
      "동일 메뉴가 임시 장바구니에 담기고 옵션이 초기화되었습니다.",
    );
  };

  const handleCartAdd = async () => {
    // if (isSubmitting) return;
    setFeedbackMessage(null);

    if (!isLoggedIn) {
      setGuestNoticeTarget("cart");
      return;
    }

    // setIsSubmitting(true);
    setGuestNoticeTarget(null);
    appendCartItem(buildCartDraft());
    setShowCartPopup(true);
    // router.push("/cart");
  };

  return (
    <main className="mx-auto w-full max-w-content py-10">
      <div className="mb-4 flex items-center justify-between text-[14px] text-gray-500">
        <Link href="/" className="font-semibold text-[#8D262F] hover:underline">
          &lt; 목록으로 돌아가기
        </Link>
        <span>
          {menu.category ?? "버거"} &gt; {menu.name}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section className="lg:col-span-5">
          <div className="aspect-square w-full overflow-hidden rounded border border-[#D9D9D9] bg-[#D9D9D9]/40">
            {menu.image_url ? (
              <img
                src={menu.image_url}
                alt={menu.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[14px] text-gray-500">
                이미지 없음
              </div>
            )}
          </div>
          <h1 className="mt-5 text-center text-[24px] font-bold text-black">
            {menu.name}
          </h1>
          {menu.description && (
            <p className="mt-2 text-center text-[14px] text-gray-600">
              {menu.description}
            </p>
          )}
          {activePattyBadges.length > 0 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              {activePattyBadges.map((badge) => (
                <img
                  key={badge.id}
                  src={badge.src}
                  alt={`${badge.label} 패티 배지`}
                  title={badge.label}
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ))}
            </div>
          )}
        </section>

        <section className="space-y-5 lg:col-span-7">
          <div className="flex items-center justify-between rounded border border-[#D9D9D9] bg-white px-5 py-4">
            <span className="text-[16px] font-bold text-black">수량</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-8 w-8 cursor-pointer rounded border border-gray-400 bg-white text-[15px] font-bold text-gray-900 hover:border-[#8D262F] hover:text-[#8D262F] disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-50 disabled:text-gray-400"
              >
                -
              </button>
              <span className="w-6 text-center text-[16px] font-bold text-gray-900 tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="h-8 w-8 cursor-pointer rounded border border-gray-400 bg-white text-[15px] font-bold text-gray-900 hover:border-[#8D262F] hover:text-[#8D262F]"
              >
                +
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-[#D9D9D9] bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <h2 className="text-[16px] font-bold text-black">
                빵부터 맛있게
              </h2>
              <span className="text-[14px] font-semibold text-[#8D262F]">
                (필수)
              </span>
              <span className="text-[14px] text-gray-400">택 1</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {BREAD_OPTIONS.map((bread) => {
                const checked = selectedBreadId === bread.id;
                return (
                  <label
                    key={bread.id}
                    className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-[14px] ${
                      checked
                        ? "border-[#8D262F] bg-[#8D262F]/5 font-bold text-[#8D262F]"
                        : "border-[#D9D9D9] bg-white text-gray-800"
                    }`}
                  >
                    <input
                      type="radio"
                      name="bread-option"
                      checked={checked}
                      onChange={() => setSelectedBreadId(bread.id)}
                      className="h-4 w-4 accent-[#8D262F]"
                    />
                    <span>
                      {bread.label}
                      {bread.price > 0
                        ? ` (+${bread.price.toLocaleString()}원)`
                        : ""}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <StepperGroup
            title="푸짐하게 패티 추가"
            subtotal={calculations.pattySubtotal}
            items={PATTY_OPTIONS}
            counts={pattyCounts}
            onChange={(id, delta) => updateStepper(setPattyCounts, id, delta)}
          />

          <StepperGroup
            title="시원한 음료 추가"
            subtotal={calculations.drinkSubtotal}
            items={DRINK_OPTIONS}
            counts={drinkCounts}
            onChange={(id, delta) => updateStepper(setDrinkCounts, id, delta)}
          />

          <StepperGroup
            title="사이드 추가"
            subtotal={calculations.sideSubtotal}
            items={SIDE_OPTIONS}
            counts={sideCounts}
            onChange={(id, delta) => updateStepper(setSideCounts, id, delta)}
          />

          <div className="rounded bg-[#D9D9D9]/40 p-5 text-[14px]">
            <h2 className="mb-3 font-bold text-black">주문 내역</h2>
            <div className="flex justify-between font-semibold text-black">
              <span>
                {menu.name} {quantity > 1 ? `x ${quantity}` : ""}
              </span>
              <span>{calculations.baseTotal.toLocaleString()}원</span>
            </div>

            <ul className="mt-3 space-y-1.5 text-gray-700">
              {selectedBread.id !== "basic" && (
                <li className="flex justify-between">
                  <span>
                    빵 선택 ({selectedBread.label} x {quantity})
                  </span>
                  <span>
                    {(selectedBread.price * quantity).toLocaleString()}원
                  </span>
                </li>
              )}
              {calculations.selectedPatties.length > 0 && (
                <li className="flex justify-between">
                  <span>
                    패티 추가 (
                    {calculations.selectedPatties
                      .map(
                        (item) =>
                          `${item.label}(+${item.price.toLocaleString()}원) * ${pattyCounts[item.id]}`,
                      )
                      .join(", ")}
                    )
                  </span>
                  <span>{calculations.pattySubtotal.toLocaleString()}원</span>
                </li>
              )}
              {calculations.selectedDrinks.length > 0 && (
                <li className="flex justify-between">
                  <span>
                    음료 추가 (
                    {calculations.selectedDrinks
                      .map((item) => {
                        const priceText =
                          item.price > 0
                            ? `(+${item.price.toLocaleString()}원)`
                            : "";
                        return `${item.label}${priceText} * ${drinkCounts[item.id]}`;
                      })
                      .join(", ")}
                    )
                  </span>
                  <span>{calculations.drinkSubtotal.toLocaleString()}원</span>
                </li>
              )}
              {calculations.selectedSides.length > 0 && (
                <li className="flex justify-between">
                  <span>
                    사이드 추가 (
                    {calculations.selectedSides
                      .map(
                        (item) =>
                          `${item.label}(+${item.price.toLocaleString()}원) * ${sideCounts[item.id]}`,
                      )
                      .join(", ")}
                    )
                  </span>
                  <span>{calculations.sideSubtotal.toLocaleString()}원</span>
                </li>
              )}
            </ul>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[20px] font-bold text-black">
              총 주문 금액
            </span>
            <span className="text-[24px] font-bold text-black">
              {calculations.totalAmount.toLocaleString()}원
            </span>
          </div>

          {feedbackMessage && (
            <p className="text-right text-[14px] font-semibold text-[#8D262F]">
              {feedbackMessage}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <div className="flex flex-col items-center">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSameMenuAdd}
                className="w-72 cursor-pointer rounded-lg bg-[#8D262F] py-4 text-[20px] font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                동일 메뉴 추가
              </button>
              {guestNoticeTarget === "same" && (
                <p className="mt-2 text-[14px] font-medium text-[#8D262F]">
                  회원가입 후 이용하실 수 있습니다.
                </p>
              )}
            </div>

            <div className="flex flex-col items-center">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleCartAdd}
                className="w-72 cursor-pointer rounded-lg bg-[#8D262F] py-4 text-[20px] font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                장바구니 담기
              </button>
              {guestNoticeTarget === "cart" && (
                <p className="mt-2 text-[14px] font-medium text-[#8D262F]">
                  장바구니에 메뉴를 담으려면 회원가입 후 이용할 수 있습니다.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
      {showCartPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={() => setShowCartPopup(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-80 rounded-lg bg-white p-6 text-center shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[16px] font-bold text-black">
              {menu.name}이(가) 장바구니에 담겼습니다.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setShowCartPopup(false)}
                className="flex-1 cursor-pointer rounded-lg border border-gray-300 bg-white py-3 text-[15px] font-bold text-gray-700 hover:bg-gray-50"
              >
                계속 쇼핑
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCartPopup(false);
                  router.push("/cart");
                }}
                className="flex-1 cursor-pointer rounded-lg bg-[#8D262F] py-3 text-[15px] font-bold text-white hover:opacity-95"
              >
                장바구니로 이동
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function StepperGroup({
  title,
  subtotal,
  items,
  counts,
  onChange,
}: {
  title: string;
  subtotal: number;
  items: StepperOption[];
  counts: Record<string, number>;
  onChange: (id: string, delta: number) => void;
}) {
  return (
    <div className="rounded-lg border border-[#D9D9D9] bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[16px] font-bold text-black">{title}</h2>
        {subtotal > 0 && (
          <span className="text-[16px] font-bold text-[#8D262F]">
            +{subtotal.toLocaleString()}원
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const count = counts[item.id] ?? 0;
          const active = count > 0;
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2"
            >
              <span
                className={`text-[14px] ${
                  active
                    ? "font-bold text-[#8D262F]"
                    : "font-medium text-gray-900"
                }`}
              >
                {item.label}
                {item.price > 0 ? ` (+${item.price.toLocaleString()}원)` : ""}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={count <= 0}
                  onClick={() => onChange(item.id, -1)}
                  className="h-7 w-7 cursor-pointer rounded border border-gray-400 bg-white text-[15px] font-bold text-gray-900 hover:border-[#8D262F] hover:text-[#8D262F] disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-50 disabled:text-gray-400"
                >
                  -
                </button>
                <span
                  className={`w-6 text-center text-[14px] tabular-nums ${
                    active
                      ? "font-bold text-[#8D262F]"
                      : "font-medium text-gray-900"
                  }`}
                >
                  {count}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(item.id, 1)}
                  className="h-7 w-7 cursor-pointer rounded border border-gray-400 bg-white text-[15px] font-bold text-gray-900 hover:border-[#8D262F] hover:text-[#8D262F]"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
