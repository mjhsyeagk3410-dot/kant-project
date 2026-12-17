export interface FranchiseMenusItem {
  id: string; // 메뉴 고유 식별자
  name: string; // 메뉴명
  brand: string; // 프랜차이즈 브랜드명
  category: string; // 메뉴 카테고리 (커피, 프라페, 버거, 사이드 등)
  price: number; // 기본 판매가 (원)
  calories: number; // 1회 제공량 열량 (kcal)
  carbs_g: number; // 탄수화물 함량 (g)
  protein_g: number; // 단백질 함량 (g)
  fat_g: number; // 지방 함량 (g)
  sugar_g: number; // 당류 함량 (g)
  sodium_mg: number; // 나트륨 함량 (mg)
  caffeine_mg: number; // 카페인 함량 (mg)
  custom_options: string[]; // 선택 가능한 커스텀 옵션 목록
  image_url: string; // 메뉴 이미지 URL
  source_url: string; // 원본 출처 페이지 URL
}
