export type Menucategory =
  | "치킨버거"
  | "소고기버거"
  | "콩고기버거"
  | "씨푸드버거";

export type Menu = {
  id: number;
  name: string;
  price: number;
  category: Menucategory;
  menu_type?: string | null;
  badge?: string | null;
  description?: string;
  image_url?: string | null;
};

export type Menus = Menu[];
