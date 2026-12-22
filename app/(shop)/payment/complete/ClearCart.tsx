"use client";

import { useEffect } from "react";
import { useCart } from "@/app/CartContext";

export default function ClearCart() {
  const { clearCart } = useCart();
  useEffect(() => {
    clearCart();
  }, []);
  return null;
}
