import { useState, useEffect } from "react";
import type { CartItem, Menu } from "@/app/(shop)/cart/types";

// Context에서 사용할 타입
export type CartStore = {
  cart: CartItem[];
  total: number;
  addMenu: (menu: Menu) => void;
  clearCart: () => void;
};
