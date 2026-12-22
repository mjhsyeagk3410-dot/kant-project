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
}
