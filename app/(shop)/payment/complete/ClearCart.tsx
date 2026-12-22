"use client";

import { useEffect } from "react";
import { useCart } from "@/app/(shop)/cart/CartContext";

export default function ClearCart() {
  const { clearCart } = useCart();
  useEffect(() => {
    clearCart();
  }, []);
  return null;
}
