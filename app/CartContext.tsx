// 장바구니 데이터를 여러 페이지가 함께 쓰게 해 주는 파일
"use client";

import {
  createContext,
  useContext,
  useState,
  ViewTransitionPseudoElement,
  type ReactNode,
} from "react";
import { CartItem } from "./(shop)/cart/types";
import { mockCart } from "./(shop)/cart/mockCart";

// 데이터 보관함에 들어갈 타입
type CartContextType = {
  cart: CartItem[];
  increase: (id: number) => void;
  decrease: (id: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
};

// 보관함 만들기
const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  // 메뉴 담기 기능이 연결되면 mockItem -> []로 변경
  const [cart, setCart] = useState<CartItem[]>(mockCart);

  const decrease = (id: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item,
      ),
    );
  };

  const increase = (id: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  const removeItem = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider
      value={{ cart, increase, decrease, removeItem, clearCart }}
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
