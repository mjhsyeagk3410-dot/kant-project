// 장바구니 데이터를 여러 페이지가 함께 쓰게 해 주는 파일
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, CartOption } from "@/app/(shop)/cart/types";
import {
  PATTY_OPTIONS,
  DRINK_OPTIONS,
  SIDE_OPTIONS,
  CART_STORAGE_KEY,
  type CartDraftItem,
  type StepperOption,
} from "@/app/(shop)/cart/cartOptions";

export const MAX_QUANTITY = 999;

type StoredItem = CartDraftItem & { cartId: number };

function countsToOptions(
  counts: Record<string, number>,
  list: StepperOption[],
): CartOption[] {
  return list
    .filter((option) => (counts[option.id] ?? 0) > 0)
    .map((option) => ({
      name: option.label, // "치킨"
      price: option.price, // 1000
      count: counts[option.id], // 1
    }));
}

//
function toCartItem(item: StoredItem): CartItem {
  const breadOption: CartOption[] =
    item.bread && item.bread.id !== "basic"
      ? [
          {
            name: `빵 변경(${item.bread.label})`,
            price: item.bread.price,
            count: 1,
          },
        ]
      : [];

  return {
    id: item.cartId,
    menu: {
      id: item.menuId,
      name: item.name,
      price: item.price,
      image: item.imageUrl ?? undefined,
    },
    // 빵 + 패티 + 음료 + 사이드를 한 배열로 합치기
    options: [
      ...breadOption,
      ...countsToOptions(item.pattyCounts, PATTY_OPTIONS),
      ...countsToOptions(item.drinkCounts, DRINK_OPTIONS),
      ...countsToOptions(item.sideCounts, SIDE_OPTIONS),
    ],
    quantity: item.quantity,
  };
}

// 같은 메뉴+옵션인지 비교 확인
function getItemKey(item: CartDraftItem) {
  const pick = (counts: Record<string, number>) =>
    Object.entries(counts ?? {})
      .filter(([, n]) => n > 0)
      .sort(([a], [b]) => a.localeCompare(b));

  return JSON.stringify([
    item.menuId,
    item.bread?.id ?? "basic",
    pick(item.pattyCounts),
    pick(item.drinkCounts),
    pick(item.sideCounts),
  ]);
}

// 같은 메뉴+옵션이면 수량 합치기
function mergeSameItems(list: StoredItem[]): StoredItem[] {
  const merged: StoredItem[] = [];
  for (const item of list) {
    const same = merged.find((m) => getItemKey(m) === getItemKey(item));
    if (same) {
      same.quantity += item.quantity;
    } else {
      merged.push({ ...item }); // 복사해서 넣기 (원본은 건드리지 않음)
    }
  }
  return merged;
}

type CartContextType = {
  cart: CartItem[];
  isLoaded: boolean;
  reloadCart: () => void;
  increase: (id: number) => void;
  decrease: (id: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
};

// 보관함 만들기
const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  // 메뉴 담기 기능이 연결되면 mockItem -> []로 변경
  const [items, setItems] = useState<StoredItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const reloadCart = () => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      const parsed: (CartDraftItem & { cartId?: number })[] = saved
        ? JSON.parse(saved)
        : [];

      const withId: StoredItem[] = parsed.map((item, index) => ({
        ...item,
        cartId: item.cartId ?? Date.now() + index,
      }));

      setItems(mergeSameItems(withId));
    } catch {
      setItems([]);
    }
    setIsLoaded(true);
  };

  // 처음 한 번 읽기
  useEffect(() => {
    queueMicrotask(() => {
      reloadCart();
    });
    // eslint
  }, []);

  // ── items가 바뀔 때마다: localStorage에 저장 ──
  // (수량 변경·삭제·비우기를 하면 새로고침해도 유지되도록)
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, isLoaded]);

  const decrease = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.cartId === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item,
      ),
    );
  };

  const increase = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        // 최대 수량보다 작을 때만 +1
        item.cartId === id && item.quantity < MAX_QUANTITY
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  };

  const setQuantity = (id: number, quantity: number) => {
    setItems((prev) =>
      prev.map((item) => (item.cartId === id ? { ...item, quantity } : item)),
    );
  };

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.cartId !== id));
  };

  const clearCart = () => setItems([]);

  const cart = items.map(toCartItem);

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoaded,
        reloadCart,
        increase,
        decrease,
        setQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// usrCart: 페이지를 꺼내쓰는 Hook
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error(
      "useCart는 CartProvider 안에서만 쓸 수 있어요. layout.tsx를 확인하세요.",
    );
  }

  return context;
}

// 금액 계산 함수
export function getItemPrice(item: CartItem) {
  const optionTotal = item.options.reduce(
    (sum, option) => sum + option.price * option.count,
    0,
  );
  return (item.menu.price + optionTotal) * item.quantity;
}

// 총 합계
export function getTotal(cart: CartItem[]) {
  return cart.reduce((sum, item) => sum + getItemPrice(item), 0);
}
