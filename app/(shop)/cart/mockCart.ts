// 임시 데이터 (추후 삭제)

import type { CartItem } from "@/app/(shop)/cart/types";

export const mockCart: CartItem[] = [
  {
    id: 1, // 장바구니 줄 번호
    menu: {
      id: 10, // 메뉴 번호 (두 번째 줄과 같은 버거라서 같은 번호)
      name: "한우 소고기 버거",
      price: 20000, // 기본 가격 (시안 금액에 맞춘 임의 값)
    },
    options: [
      { name: "제로사이다", price: 1000, count: 1 },
      { name: "제로콜라", price: 1000, count: 3 },
      { name: "양념감자", price: 500, count: 2 },
    ],
    quantity: 1,
    // 금액: (20,000 + 1,000×1 + 1,000×3 + 500×2) × 1 = 25,000원
  },

  // ── 두 번째 줄: 같은 버거인데 옵션이 다름 → 다른 줄 ──
  {
    id: 2, // 줄 번호는 첫 번째 줄과 달라야 해요!
    menu: {
      id: 10,
      name: "한우 소고기 버거",
      price: 20000,
    },
    options: [{ name: "양념감자", price: 500, count: 2 }],
    quantity: 1,
    // 금액: (20,000 + 500×2) × 1 = 21,000원
    // (시안은 둘 다 25,000원이지만 시안의 금액은 예시 값이라 실제 계산대로 나와요)
  },
];
