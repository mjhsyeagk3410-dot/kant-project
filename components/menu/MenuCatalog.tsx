"use client";

import { useState } from "react";
import type { Menu, Menucategory } from "@/types/menu";

type MenuCatalogProps = {
  initialMenus: Menu[];
};

const CATEGORY_TO_DB: Record<string, string[]> = {
  치킨버거: ["닭고기", "치킨"],
  소고기버거: ["소고기"],
  콩고기버거: ["콩고기"],
  씨푸드버거: ["쉬림프", "새우", "씨푸드"],
};

const CATEGORIES: (Menucategory | "전체")[] = [
  "전체",
  "치킨버거",
  "소고기버거",
  "콩고기버거",
  "씨푸드버거",
];

export default function MenuCatalog({ initialMenus }: MenuCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    Menucategory | "전체"
  >("전체");

  const filteredMenus =
    selectedCategory === "전체"
      ? initialMenus
      : initialMenus.filter((menu) => {
          const menuType = (menu.menu_type ?? "").trim().toLowerCase();
          if (menuType && menuType !== "burger") return false;

          const dbCategory = (menu.category ?? "").trim();
          const allowed = CATEGORY_TO_DB[selectedCategory] ?? [
            selectedCategory,
          ];
          return allowed.includes(dbCategory);
        });

  return (
    <>
      <div className="flex items-center justify-between border-b pb-3">
        <div className="flex items-center gap-10">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`cursor-pointer pb-2 ${
                selectedCategory === category
                  ? "font-bold text-black border-b-2 border-black"
                  : "text-gray-400"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-400">총 {filteredMenus.length}개</p>
      </div>

      <section className="mt-6 grid grid-cols-4 gap-4">
        {filteredMenus.map((menu) => (
          <article
            key={menu.id}
            className="border border-gray-200 rounded p-4 flex flex-col"
          >
            <div className="flex justify-end">
              {menu.badge && <span>{menu.badge}</span>}
            </div>
            <div className="w-full aspect-square overflow-hidden bg-gray-200 rounded">
              {menu.image_url ? (
                <img
                  src={menu.image_url}
                  alt={menu.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-gray-400">
                  이미지 없음
                </div>
              )}
            </div>
            <h2>{menu.name}</h2>
            <p>{menu.price}원</p>
            <p>{menu.description}</p>
          </article>
        ))}
      </section>
    </>
  );
}
