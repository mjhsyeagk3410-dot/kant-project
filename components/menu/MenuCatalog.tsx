"use client";

import { useState } from "react";
import type { MajorCategory, Menu, Menucategory } from "@/types/menu";

type MenuCatalogProps = {
  initialMenus: Menu[];
};

const MAJOR_CATEGORIES: MajorCategory[] = ["전체", "버거"];

const CATEGORY_TO_DB: Record<string, string[]> = {
  치킨버거: ["닭고기", "치킨"],
  소고기버거: ["소고기"],
  콩고기버거: ["콩고기"],
  씨푸드버거: ["쉬림프", "새우", "씨푸드"],
};

const CATEGORIES: Menucategory[] = [
  "전체",
  "치킨버거",
  "소고기버거",
  "콩고기버거",
  "씨푸드버거",
];

export default function MenuCatalog({ initialMenus }: MenuCatalogProps) {
  const [selectedMajor, setSelectedMajor] = useState<MajorCategory>("전체");
  const [selectedCategory, setSelectedCategory] =
    useState<Menucategory>("전체");

  const handleSelectMajor = (major: MajorCategory) => {
    setSelectedMajor(major);
    setSelectedCategory("전체");
  };

  const filteredMenus = initialMenus.filter((menu) => {
    const menuType = (menu.menu_type ?? "").trim().toLowerCase();

    // 전체 / 버거 모두 버거 카탈로그 기준으로 통일 (45 -> 25)
    if (menuType !== "burger") {
      return false;
    }

    if (selectedCategory === "전체") {
      return true;
    }

    const dbCategory = (menu.category ?? "").trim();
    const allowed = CATEGORY_TO_DB[selectedCategory] ?? [selectedCategory];
    return allowed.includes(dbCategory);
  });

  return (
    <>
      <div className="border-b border-[#7a2323]">
        {/* 1단: 대분류 탭 (전체 / 버거) */}
        <div className="flex items-end justify-between">
          <div className="flex items-center gap-2">
            {MAJOR_CATEGORIES.map((major) => {
              const isActive = selectedMajor === major;
              return (
                <button
                  key={major}
                  type="button"
                  onClick={() => handleSelectMajor(major)}
                  className={`cursor-pointer px-8 py-3 text-base font-semibold rounded-t-lg transition-colors ${
                    isActive
                      ? "bg-[#7a2323] text-white"
                      : "text-gray-700 hover:text-[#7a2323]"
                  }`}
                >
                  {major}
                </button>
              );
            })}
          </div>
          <p className="pb-2 text-sm text-gray-400">
            총 {filteredMenus.length}개
          </p>
        </div>

        {/* 2단: 소분류 탭 */}
        <div className="flex items-center gap-8 bg-white px-4 py-3">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer text-sm transition-colors ${
                  isActive
                    ? "font-bold text-[#7a2323]"
                    : "text-gray-600 hover:text-[#7a2323]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {filteredMenus.length === 0 ? (
        <div className="mt-6 rounded border border-gray-200 p-8 text-center text-sm text-gray-500">
          <p>선택한 조건에 맞는 메뉴가 없습니다.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedMajor("전체");
              setSelectedCategory("전체");
            }}
            className="mt-3 cursor-pointer underline text-[#7a2323]"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <section className="mt-6 grid grid-cols-4 gap-4">
          {filteredMenus.map((menu) => (
            <article
              key={menu.id}
              className="border border-gray-200 rounded p-4 flex flex-col"
            >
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
              <h2 className="mt-3 font-semibold">{menu.name}</h2>
              <p className="text-sm text-gray-600">
                {menu.price.toLocaleString()}원
              </p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
