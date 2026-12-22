// 회원 정보 (임시 데이터)
export type User = {
  name: string; // 이름
  phone: string; // 연락처
  address: string; // 주소
};

export const mockUser: User = {
  name: "김칸트",
  phone: "010-1234-5678",
  address: "서울특별시 사랑구 행복로 486 행복빌라 1004호",
};
