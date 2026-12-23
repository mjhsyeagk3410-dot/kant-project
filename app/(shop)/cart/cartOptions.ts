// 빵 옵션 하나의 모양
export type BreadOption = {
  id: string; // 영어 id (예: "rice")
  label: string; // 화면에 보이는 이름 (예: "라이스")
  price: number; // 추가 금액
};

// +/- 로 개수를 고르는 옵션 하나의 모양 (패티·음료·사이드)
export type StepperOption = {
  id: string;
  label: string;
  price: number;
};

export const BREAD_OPTIONS: BreadOption[] = [
  { id: "basic", label: "기본", price: 0 },
  { id: "rice", label: "라이스", price: 500 },
  { id: "wheat", label: "위트", price: 500 },
  { id: "grain", label: "그레인", price: 500 },
  { id: "honey-oat", label: "허니오트", price: 500 },
];

export const PATTY_OPTIONS: StepperOption[] = [
  { id: "chicken", label: "치킨", price: 1000 },
  { id: "beef", label: "소고기", price: 1000 },
  { id: "shrimp", label: "쉬림프", price: 1000 },
  { id: "soy", label: "콩고기", price: 1000 },
];

export const DRINK_OPTIONS: StepperOption[] = [
  { id: "cola", label: "콜라", price: 0 },
  { id: "zero-cola", label: "제로 콜라", price: 500 },
  { id: "cider", label: "사이다", price: 0 },
  { id: "zero-cider", label: "제로 사이다", price: 500 },
];

export const SIDE_OPTIONS: StepperOption[] = [
  { id: "fries", label: "감자튀김", price: 1000 },
  { id: "seasoned-fries", label: "양념감자", price: 1000 },
  { id: "cheese-stick", label: "치즈스틱", price: 1000 },
];

// 브라우저 localStorage에 장바구니를 저장할 때 쓰는 이름표
export const CART_STORAGE_KEY = "kant_burger_cart";

// 상세 페이지에서 "장바구니 담기" 할 때 만드는 데이터 모양
export type CartDraftItem = {
  menuId: number;
  name: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
  bread: BreadOption;
  pattyCounts: Record<string, number>; // { "chicken": 1, "beef": 0, ... }
  drinkCounts: Record<string, number>;
  sideCounts: Record<string, number>;
  totalAmount: number;
};
