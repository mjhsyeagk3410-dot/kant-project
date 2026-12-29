// 장바구니 옵션 관련 공통 상수·타입·함수
// 옵션 가격은 모두 DB(menus.price) 기준 → 여기서 가격을 하드코딩하지 않음
import type { CartOption } from "@/app/(shop)/cart/types";

// 브라우저 localStorage에 장바구니를 저장할 때 쓰는 이름표
export const CART_STORAGE_KEY = "kant_burger_cart";

// 옵션으로 쓰이는 menus.menu_type
export const OPTION_MENU_TYPES = [
  "bread",
  "patty",
  "topping",
  "drink",
  "side",
] as const;

// 빵을 바꾸지 않은 경우의 빵 이름 (장바구니 옵션에 넣지 않음)
export const BASIC_BREAD_NAME = "기본";

// 빵 옵션은 "빵 변경(라이스)" 처럼 저장됨 (관리자 통계가 이 형식을 사용)
export const BREAD_PREFIX = "빵 변경(";
export const toBreadOptionName = (breadName: string) =>
  `${BREAD_PREFIX}${breadName})`;

// DB에서 읽어 온 옵션 메뉴 한 줄
export type OptionMenu = {
  id: number;
  name: string;
  price: number;
  menuType: string;
};

// 장바구니 옵션 → DB 옵션 메뉴 찾기
// menuId가 있으면 id로, 없으면(예전에 담긴 항목) 이름으로 찾음
export function findOptionMenu(
  option: Pick<CartOption, "menuId" | "name">,
  menus: OptionMenu[],
): OptionMenu | undefined {
  const isBread = option.name.startsWith(BREAD_PREFIX);
  const candidates = menus.filter(
    (menu) => (menu.menuType === "bread") === isBread,
  );

  if (option.menuId !== undefined) {
    return candidates.find((menu) => menu.id === option.menuId);
  }

  const name = isBread
    ? option.name.slice(BREAD_PREFIX.length, -1)
    : option.name;
  return candidates.find((menu) => menu.name === name);
}

// 상세 페이지에서 "장바구니 담기" 할 때 만드는 데이터 모양
export type CartDraftItem = {
  menuId: number;
  name: string;
  price: number; // menus.price
  imageUrl?: string | null;
  quantity: number;
  options: CartOption[]; // 빵·패티·토핑·음료·사이드 (가격 = menus.price)
};
