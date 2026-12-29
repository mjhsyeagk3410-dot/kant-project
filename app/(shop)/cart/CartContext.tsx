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
  CART_STORAGE_KEY,
  findOptionMenu,
  toBreadOptionName,
  type CartDraftItem,
} from "@/app/(shop)/cart/cartOptions";
import { getLatestPrices } from "@/app/(shop)/cart/actions";

export const MAX_QUANTITY = 999;

type StoredItem = CartDraftItem & { cartId: number };

// ── 예전 형식(pattyCounts 등)으로 저장된 장바구니 변환용 ──
// 예전 옵션 키 → DB(menus) 이름. 가격은 불러온 뒤 DB 가격으로 다시 채움
const LEGACY_OPTION_NAMES: Record<string, string> = {
  chicken: "닭고기",
  beef: "소고기",
  shrimp: "쉬림프",
  soy: "콩고기",
  cola: "콜라",
  "zero-cola": "콜라(제로)",
  cider: "사이다",
  "zero-cider": "사이다(제로)",
  fries: "감자튀김",
  "seasoned-fries": "양념감자",
  "cheese-stick": "치즈스틱",
};

type LegacyFields = {
  bread?: { id: string; label: string; price: number };
  pattyCounts?: Record<string, number>;
  drinkCounts?: Record<string, number>;
  sideCounts?: Record<string, number>;
};

function legacyToOptions(item: LegacyFields): CartOption[] {
  const options: CartOption[] = [];
  if (item.bread && item.bread.id !== "basic") {
    options.push({
      name: toBreadOptionName(item.bread.label),
      price: item.bread.price,
      count: 1,
    });
  }
  for (const counts of [item.pattyCounts, item.drinkCounts, item.sideCounts]) {
    for (const [key, count] of Object.entries(counts ?? {})) {
      const name = LEGACY_OPTION_NAMES[key];
      if (name && count > 0) options.push({ name, price: 0, count });
    }
  }
  return options;
}

// localStorage에서 읽은 한 줄 → StoredItem
function toStoredItem(
  raw: Partial<StoredItem> & LegacyFields,
  index: number,
): StoredItem {
  return {
    menuId: Number(raw.menuId),
    name: raw.name ?? "",
    price: Number(raw.price ?? 0),
    imageUrl: raw.imageUrl ?? null,
    quantity: Number(raw.quantity ?? 1),
    options: Array.isArray(raw.options) ? raw.options : legacyToOptions(raw),
    cartId: raw.cartId ?? Date.now() + index,
  };
}

// 메뉴·옵션 가격을 DB 최신 가격으로 바꾸기
function applyLatestPrices(
  item: StoredItem,
  latest: Awaited<ReturnType<typeof getLatestPrices>>,
): StoredItem {
  return {
    ...item,
    price: latest.menuPrices[item.menuId] ?? item.price,
    options: item.options.map((option) => {
      const menu = findOptionMenu(option, latest.options);
      return menu ? { ...option, menuId: menu.id, price: menu.price } : option;
    }),
  };
}

function toCartItem(item: StoredItem): CartItem {
  return {
    id: item.cartId,
    menu: {
      id: item.menuId,
      name: item.name,
      price: item.price,
      image: item.imageUrl ?? undefined,
    },
    // 빵 + 패티 + 토핑 + 음료 + 사이드 (가격 = DB menus.price)
    options: item.options,
    quantity: item.quantity,
  };
}

// 같은 메뉴+옵션인지 비교 확인
function getItemKey(item: CartDraftItem) {
  const options = item.options
    .filter((option) => option.count > 0)
    .map((option) => [option.name, option.count] as const)
    .sort(([a], [b]) => a.localeCompare(b));

  return JSON.stringify([item.menuId, options]);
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
    let loaded: StoredItem[] = [];
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      const parsed: unknown = saved ? JSON.parse(saved) : [];
      loaded = Array.isArray(parsed)
        ? mergeSameItems(parsed.map(toStoredItem))
        : [];
    } catch {
      loaded = [];
    }
    setItems(loaded);
    setIsLoaded(true);

    // DB에 등록된 최신 가격으로 메뉴·옵션 가격 맞추기
    if (loaded.length === 0) return;
    getLatestPrices(loaded.map((item) => item.menuId))
      .then((latest) => {
        setItems((prev) => prev.map((item) => applyLatestPrices(item, latest)));
      })
      .catch((error) => {
        console.error("장바구니 가격 갱신 실패:", error);
      });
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
