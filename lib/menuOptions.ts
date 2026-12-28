export type OptionGroupKey = "bread" | "patty" | "topping" | "drink" | "side";

export interface MenuOptionItem {
  id: number; // menus.id (DB 기준 식별자)
  optionKey: string; // 기존 코드/뱃지/카운트 맵 호환용 키
  name: string; // menus.name
  price: number; // menus.price
  category: string | null;
}

export interface MenuOptionGroups {
  bread: MenuOptionItem[];
  patty: MenuOptionItem[];
  topping: MenuOptionItem[];
  drink: MenuOptionItem[];
  side: MenuOptionItem[];
}
