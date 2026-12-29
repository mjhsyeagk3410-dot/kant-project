export type MajorCategory = "전체" | "버거";

export type MenuType =
  | "bread"
  | "burger"
  | "drink"
  | "patty"
  | "side"
  | "topping";

export type DbBurgerCategory = "닭고기" | "소고기" | "쉬림프" | "콩고기";

export type Menucategory =
  | "전체"
  | "치킨버거"
  | "소고기버거"
  | "콩고기버거"
  | "씨푸드버거";

export const CATEGORY_LABEL_MAP: Record<
  DbBurgerCategory,
  Exclude<Menucategory, "전체">
> = {
  닭고기: "치킨버거",
  소고기: "소고기버거",
  쉬림프: "씨푸드버거",
  콩고기: "콩고기버거",
};

export interface Menu {
  id: number;
  name: string;
  price: number;
  menu_type: MenuType | null;
  category: DbBurgerCategory | null;
  image_url?: string | null;
  description?: string | null;
  created_at?: string | null;
}

export type Menus = Menu[];
