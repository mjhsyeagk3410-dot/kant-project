// 타입 Type
// 상분 구분(종류) | 유니온
export type Category = "burger" | "drink" | "sides";

// 메뉴
export type Menu = {
  id: number;
  name: string;
  price: number;
  category?: Category;
  image?: string;
};

// 버거에 추가한 옵션
export type CartOption = {
  menuId?: number; // 옵션의 menus.id → 7 (예전에 담긴 항목에는 없을 수 있음)
  name: string; // 옵션 이름 → "콜라(제로)"
  price: number; // 옵션 1개당 추가 금액 → 1000
  count: number; // 옵션 개수 → 3
};

// 장바구니
export type CartItem = {
  id: number;
  menu: Menu;
  options: CartOption[];
  quantity: number;
};
