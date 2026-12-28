// 관리자 화면에서 같이 쓰는 고정 값 모음

// ── 목록 공통 ──
export const PAGE_SIZE = 10; // 한 페이지에 보여줄 줄 수

// ── 주문 ──
export const ORDER_STATUSES = ["결제완료", "배송중", "배송완료", "취소"];

// 주문 상태별 글자 색
export const ORDER_STATUS_COLORS: Record<string, string> = {
  결제완료: "text-[#2F6FEB]", // 파랑
  배송중: "text-[#E0A100]", // 노랑
  배송완료: "text-[#1E9E4A]", // 초록
  취소: "text-[#555555]", // 회색
};

// ── 회원 ──
export const MEMBER_STATUSES = ["활성", "비활성", "탈퇴"];

// 회원 상태별 배지 색
export const MEMBER_STATUS_COLORS: Record<string, string> = {
  활성: "bg-[#E5F5EA] text-[#1E9E4A]",
  비활성: "bg-gray-100 text-gray-500",
  탈퇴: "bg-[#FDECEC] text-[#D93838]",
};

// 회원 목록 정렬 (value : 주소창 값, label : 화면 글자)
export const MEMBER_SORTS = [
  { value: "recent", label: "가입일 최신순" },
  { value: "orders", label: "주문 수 많은순" },
  { value: "spent", label: "총 결제액 높은순" },
];

// ── 상품 ──
// value : DB 의 menu_type 값, label : 화면 글자
export const PRODUCT_TYPES = [
  { value: "burger", label: "버거" },
  { value: "drink", label: "음료" },
  { value: "side", label: "사이드" },
  { value: "bread", label: "빵" },
  { value: "topping", label: "토핑" },
];

// 판매 상태 (value : DB 의 status 값, label : 화면 글자, color : 글자 색)
export const SALE_STATUSES = [
  { value: "on_sale", label: "판매중", color: "text-[#1E9E4A]" },
  { value: "sold_out", label: "품절", color: "text-[#D93838]" },
  { value: "hidden", label: "숨김", color: "text-gray-500" },
];

// 삭제한 상품의 status 값 (목록에 안 나와서 위 고르기 목록에는 넣지 않음)
export const DELETED_STATUS = "deleted";

// 올바른 판매 상태 값인지 확인
export const isSaleStatus = (value: string) =>
  SALE_STATUSES.some((status) => status.value === value);

// 버거 패티 (DB 의 category 값)
export const PATTY_NAMES = ["소고기", "닭고기", "쉬림프", "콩고기"];

// 올릴 수 있는 이미지 종류와 크기
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const IMAGE_MAX_SIZE = 5 * 1024 * 1024; // 5MB
