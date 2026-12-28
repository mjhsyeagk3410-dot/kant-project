// 대시보드 : 차트 기간 (서울 날짜, 양 끝 날짜 포함)
export type DateRange = {
  from: string; // 시작일 (예 : "2026-12-01")
  to: string; // 종료일 (예 : "2026-12-28")
};

// 대시보드 : 하루치 주문 수·매출
export type DailyStat = {
  date: string; // 차트 가로축 날짜 (예 : "11/24")
  orders: number; // 그날 주문 수
  sales: number; // 그날 매출
};

// 대시보드 : 패티 하나의 판매 수
export type PattyStat = {
  patty: string; // 패티 이름 (예 : "소고기")
  count: number; // 팔린 개수
};

// 대시보드 : 메뉴 하나의 판매 수
export type ItemStat = {
  name: string; // 메뉴 이름 (예 : "콜라")
  count: number; // 팔린(고른) 개수
};

// 대시보드 : 빵·음료·사이드·토핑 묶음
export type MenuTypeStats = {
  bread: ItemStat[];
  drink: ItemStat[];
  side: ItemStat[];
  topping: ItemStat[];
};

// 대시보드 : 최근 주문 1건
export type RecentOrder = {
  id: number; // 주문 번호
  memberName: string; // 회원 이름
  summary: string; // 주문 메뉴 요약 (예 : "리아 새우 외 1개")
  totalPrice: number; // 총액
  status: string; // 결제완료 · 배송중 · 배송완료 · 취소
  orderedAt: Date; // 주문 시각
};
