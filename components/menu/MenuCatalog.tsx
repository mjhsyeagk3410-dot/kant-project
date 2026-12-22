"use client";

import { useState } from "react";
import type { Menu, Menucategory } from "@/types/menu";
import Link from "next/link";

type MenuCatalogProps = {
  initialMenus: Menu[];
};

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
  const [selectedCategory, setSelectedCategory] =
    useState<Menucategory>("전체");
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredMenus = initialMenus.filter((menu) => {
    const menuType = (menu.menu_type ?? "").trim().toLowerCase();

    // 버거 카탈로그 기준 (25개)
    if (menuType !== "burger") {
      return false;
    }

    if (selectedCategory !== "전체") {
      const dbCategory = (menu.category ?? "").trim();
      const allowed = CATEGORY_TO_DB[selectedCategory] ?? [selectedCategory];
      if (!allowed.includes(dbCategory)) return false;
    }

    if (!normalizedQuery) return true;
    return menu.name.toLowerCase().includes(normalizedQuery);
  });

  return (
    <>
      <div className="mx-auto w-full max-w-7xl bg-white">
        {/* 1단 탭: 기존 대분류 서식 + 소분류 텍스트 */}
        <div className="border-b border-[#8D262F]">
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-center gap-2">
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`cursor-pointer px-8 py-3 text-base font-semibold rounded-t-lg transition-colors ${
                      isActive
                        ? "bg-[#8D262F] text-white"
                        : "text-gray-700 hover:text-[#8D262F]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
            <p className="shrink-0 whitespace-nowrap pb-2 text-sm text-gray-400">
              총 {filteredMenus.length}개
            </p>
          </div>
        </div>

        {/* 검색 입력 UI */}
        <div className="mt-4 flex justify-end">
          <div className="relative flex w-80 items-center rounded-lg border border-gray-300 bg-white px-3 py-2 focus-within:border-[#8D262F]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="메뉴명을 검색해 보세요"
              aria-label="메뉴 검색"
              className="w-full pr-7 text-sm font-normal text-black placeholder:text-gray-400 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="검색어 지우기"
                className="mr-1 cursor-pointer text-xs text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            )}
            <span aria-hidden="true" className="text-gray-700">
              🔍
            </span>
          </div>
        </div>

        {/* 결과 없음 화면 / 카드 그리드 분기 */}
        {filteredMenus.length === 0 ? (
          <div className="mt-6 rounded border border-gray-200 p-8 text-center text-sm text-gray-500">
            <p>
              {normalizedQuery
                ? `"${searchQuery.trim()}"에 대한 검색 결과가 없습니다.`
                : "선택한 조건에 맞는 메뉴가 없습니다."}
            </p>
            <div className="mt-3 flex items-center justify-center gap-4">
              {normalizedQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="cursor-pointer underline text-[#8D262F]"
                >
                  검색어 지우기
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("전체");
                  setSearchQuery("");
                }}
                className="cursor-pointer underline text-gray-600"
              >
                전체 필터 초기화
              </button>
            </div>
          </div>
        ) : (
          <section className="mt-6 grid grid-cols-4 gap-4">
            {filteredMenus.map((menu) => (
              <article
                key={menu.id}
                className="flex flex-col rounded border border-[#D9D9D9] bg-white p-4 transition-colors hover:border-[#8D262F]"
              >
                <Link href={`/menu/${menu.id}`} className="flex flex-col">
                  <div className="aspect-square w-full overflow-hidden rounded bg-[#D9D9D9]/40">
                    {menu.image_url ? (
                      <img
                        src={menu.image_url}
                        alt={menu.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[14px] text-gray-500">
                        이미지 없음
                      </div>
                    )}
                  </div>
                  <h2 className="mt-3 text-[20px] font-bold text-black">
                    {menu.name}
                  </h2>
                  <p className="mt-1 text-[16px] text-gray-700">
                    {menu.price.toLocaleString()}원
                  </p>
                </Link>
              </article>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
