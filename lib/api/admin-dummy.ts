// 주문 데이터 (가짜) 라서 추후 테이블이랑 연결된 갑승로 바꿔서 admin.ts 에 적어야 함

// 하루치 데이터 형태
export type DailyStat = {
  date: string; // 해당 날짜
  orders: number; // 주문 수
  sales: number; // 매출
};

// 최근 days일 동안의 일별 데이터 (오래된 날짜 -> 최근 날짜)
export function getDummyDailyStats(days: number): DailyStat[] {
  const stats: DailyStat[] = [];

  // i = 며칠 전인지
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); // 오늘 날짜 나타내는 함수
    d.setDate(d.getDate() - i); // i일 전으로 d 설정

    const date = `${d.getMonth() + 1}/${d.getDate()}`; // 계산할 날짜

    const orders = 30 + ((d.getDate() * 7) % 30); // 임의의 계산식
    const sales = orders * 11000; // 임의의 가격

    stats.push({ date, orders, sales }); // 배열에 해당 날짜 데이터 추가
  }
  return stats;
}

// 패티 하나의 판매 데이터 모양
export type PattyStat = {
  patty: string; // 패티 이름 (예: "소고기")
  count: number; // 그 패티 버거가 팔린 개수
};

// 기간별 버거 패티 판매 수 (가짜)
export function getDummyPattyStats(days: number): PattyStat[] {
  // 30일간 패티 판매 데이터
  if (days === 30) {
    return [
      { patty: "소고기", count: 540 },
      { patty: "닭고기", count: 372 },
      { patty: "쉬림프", count: 228 },
      { patty: "콩고기", count: 96 },
    ];
  }

  // 7일간 패티 판매 데이터
  return [
    { patty: "소고기", count: 132 },
    { patty: "닭고기", count: 78 },
    { patty: "쉬림프", count: 63 },
    { patty: "콩고기", count: 27 },
  ];
}

// 메뉴 하나의 판매 데이터 모양
export type ItemStat = {
  name: string; // 메뉴 이름
  count: number; // 팔린 개수
};

// 차트 4개에 쓸 배열 4개를 묶은 모양
export type MenuTypeStats = {
  bread: ItemStat[]; // 빵 5종
  drink: ItemStat[]; // 음료 4종
  side: ItemStat[]; // 사이드 3종
  topping: ItemStat[]; // 토핑 4종
};

// 기간별 빵·음료·사이드·토핑 판매 수 (가짜)
export function getDummyMenuTypeStats(days: number): MenuTypeStats {
  if (days === 30) {
    return {
      bread: [
        { name: "위트", count: 230 },
        { name: "그레인", count: 168 },
        { name: "허니오트", count: 214 },
        { name: "라이스", count: 104 },
        { name: "기본", count: 520 },
      ],
      drink: [
        { name: "콜라", count: 186 },
        { name: "콜라(제로)", count: 171 },
        { name: "사이다", count: 88 },
        { name: "사이다(제로)", count: 79 },
      ],
      side: [
        { name: "감자튀김", count: 205 },
        { name: "양념감자", count: 98 },
        { name: "치즈스틱", count: 87 },
      ],
      topping: [
        { name: "치즈", count: 262 },
        { name: "양파", count: 140 },
        { name: "양상추", count: 151 },
        { name: "토마토", count: 119 },
      ],
    };
  }

  return {
    bread: [
      { name: "위트", count: 52 },
      { name: "그레인", count: 37 },
      { name: "허니오트", count: 61 },
      { name: "라이스", count: 22 },
      { name: "기본", count: 128 },
    ],
    drink: [
      { name: "콜라", count: 44 },
      { name: "콜라(제로)", count: 36 },
      { name: "사이다", count: 21 },
      { name: "사이다(제로)", count: 17 },
    ],
    side: [
      { name: "감자튀김", count: 47 },
      { name: "양념감자", count: 26 },
      { name: "치즈스틱", count: 19 },
    ],
    topping: [
      { name: "치즈", count: 64 },
      { name: "양파", count: 31 },
      { name: "양상추", count: 42 },
      { name: "토마토", count: 28 },
    ],
  };
}

// 기간별 인기 상품 TOP 5 (가짜)
export function getDummyTopProducts(days: number): ItemStat[] {
  if (days === 30) {
    return [
      { name: "리아 불고기", count: 248 },
      { name: "감자튀김", count: 205 },
      { name: "리아 새우", count: 192 },
      { name: "콜라", count: 186 },
      { name: "핫크리스피치킨버거", count: 171 },
    ];
  }

  return [
    { name: "리아 불고기", count: 58 },
    { name: "리아 새우", count: 51 },
    { name: "감자튀김", count: 47 },
    { name: "콜라", count: 44 },
    { name: "데리버거", count: 39 },
  ];
}

// 주문 1건의 표시용 데이터 모양
export type RecentOrder = {
  id: number; // 주문 번호
  memberName: string; // 주문한 회원 이름
  summary: string; // 주문 메뉴 요약 (예: "리아 불고기 외 2개")
  totalPrice: number; // 총액
  status: string; // 결제완료 · 배송중 · 배송완료 · 취소
  orderedAt: Date; // 주문 시각 (DB 의 timestamptz 도 Date 로 들어와서 똑같이 맞춤)
};

// 최근 주문 5건 (가짜) : 최신 주문이 맨 위
export function getDummyRecentOrders(): RecentOrder[] {
  return [
    {
      id: 1042,
      memberName: "김민수",
      summary: "리아 불고기 외 2개",
      totalPrice: 9300,
      status: "결제완료",
      orderedAt: new Date("2026-12-21T11:52:00"),
    },
    {
      id: 1041,
      memberName: "이서연",
      summary: "한우불고기버거 외 1개",
      totalPrice: 13300,
      status: "결제완료",
      orderedAt: new Date("2026-12-21T11:40:00"),
    },
    {
      id: 1040,
      memberName: "박지훈",
      summary: "리아 새우",
      totalPrice: 5600,
      status: "배송중",
      orderedAt: new Date("2026-12-21T11:21:00"),
    },
    {
      id: 1039,
      memberName: "최유진",
      summary: "미라클버거 외 2개",
      totalPrice: 10700,
      status: "배송완료",
      orderedAt: new Date("2026-12-21T10:58:00"),
    },
    {
      id: 1038,
      memberName: "정하늘",
      summary: "핫크리스피치킨버거 외 1개",
      totalPrice: 8500,
      status: "취소",
      orderedAt: new Date("2026-12-21T10:33:00"),
    },
  ];
}
