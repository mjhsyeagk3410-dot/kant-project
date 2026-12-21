export type Menucategory =
  | "치킨버거"
  | "소고기버거"
  | "돼지버거"
  | "씨푸드버거";

export type Menu = {
  id: number;
  name: string;
  price: number;
  category: Menucategory;
  badge?: string;
  description: string;
  image?: string;
};

export type Menus = Menu[];
