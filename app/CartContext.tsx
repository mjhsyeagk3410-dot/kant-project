// 장바구니 데이터를 여러 페이지가 함께 쓰게 해 주는 파일
"use client";

import { createContext, useContext, useState, type RaactNode } from "react";
import { CartItem } from "./(shop)/cart/types";

type CartContextType = {
  cart: CartItem[];
};
