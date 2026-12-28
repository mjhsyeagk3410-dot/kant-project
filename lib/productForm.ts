import { isSaleStatus, PATTY_NAMES, PRODUCT_TYPES } from "@/constants/admin";

// 상품 등록·수정 폼에 입력한 값
export type ProductValues = {
  type: string; // burger · drink · side · bread · topping
  name: string;
  price: string; // 입력칸 값이라 글자로 받음
  status: string; // on_sale · sold_out · hidden
  patty: string; // 버거일 때만
  description: string; // 버거일 때만
  imageUrl: string;
};

// 칸 이름 → 빨간 안내 글자 (문제 없으면 {} )
export type ProductErrors = Partial<Record<keyof ProductValues, string>>;

export const NAME_MAX = 30;
export const DESCRIPTION_MAX = 200;
const PRICE_MAX = 1000000;

// 입력한 값 확인 : 화면에서 한 번, 서버에서 저장하기 전에 한 번 더 씀
// hasFile = 업로드할 파일을 골랐는지 (골랐으면 이미지 주소가 비어 있어도 됨)
export function validateProduct(
  values: ProductValues,
  hasFile = false,
): ProductErrors {
  const errors: ProductErrors = {};
  const isBurger = values.type === "burger";

  if (!PRODUCT_TYPES.some((type) => type.value === values.type)) {
    errors.type = "카테고리를 골라 주세요.";
  }

  const name = values.name.trim();
  if (!name) errors.name = "상품명을 입력해 주세요.";
  else if (name.length > NAME_MAX) {
    errors.name = `상품명은 ${NAME_MAX}자까지 입력할 수 있어요.`;
  }

  // 빵은 기본 빵이 0원이라 0원부터, 나머지는 100원부터
  const price = Number(values.price);
  const priceMin = values.type === "bread" ? 0 : 100;
  if (!/^\d+$/.test(values.price)) {
    errors.price = "가격을 숫자로 입력해 주세요.";
  } else if (price < priceMin) {
    errors.price = `가격은 ${priceMin}원 이상 입력해 주세요.`;
  } else if (price > PRICE_MAX) {
    errors.price = "가격은 1,000,000원까지 입력할 수 있어요.";
  }

  if (!isSaleStatus(values.status)) {
    errors.status = "판매 상태를 골라 주세요.";
  }

  if (isBurger && !PATTY_NAMES.includes(values.patty)) {
    errors.patty = "패티를 골라 주세요.";
  }

  const description = values.description.trim();
  if (isBurger && !description) {
    errors.description = "상품 설명을 입력해 주세요.";
  } else if (isBurger && description.length > DESCRIPTION_MAX) {
    errors.description = `상품 설명은 ${DESCRIPTION_MAX}자까지 입력할 수 있어요.`;
  }

  const imageUrl = values.imageUrl.trim();
  if (!hasFile) {
    if (!imageUrl) {
      errors.imageUrl = "이미지를 올리거나 이미지 URL을 입력해 주세요.";
    } else if (
      // DB 규칙 : "https://..." 또는 public 폴더의 "/bread/wheat.jpg" 같은 주소만 가능
      !/^\/[^/]/.test(imageUrl) &&
      !(imageUrl.startsWith("https://") && URL.canParse(imageUrl))
    ) {
      errors.imageUrl = "https:// 로 시작하는 주소를 입력해 주세요.";
    }
  }

  return errors;
}
