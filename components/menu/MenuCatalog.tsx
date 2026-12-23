"use client";

import { useMemo, useState } from "react";
import type { Menu, Menucategory } from "@/types/menu";
import Link from "next/link";

export type PattyBadgeItem = {
  id: number;
  name: string;
  image_url: string | null;
};

type MenuCatalogProps = {
  initialMenus: Menu[];
  pattyBadges?: PattyBadgeItem[];
};

type MajorCategory = "전체" | "추천메뉴" | "신상품";

const MAJOR_CATEGORIES: MajorCategory[] = ["전체", "추천메뉴", "신상품"];

const CATEGORY_TO_DB: Record<string, string[]> = {
  치킨버거: ["닭고기", "치킨"],
  소고기버거: ["소고기"],
  콩고기버거: ["콩고기"],
  씨푸드버거: ["쉬림프", "새우", "씨푸드"],
};

const SUB_CATEGORIES: Menucategory[] = [
  "전체",
  "치킨버거",
  "소고기버거",
  "콩고기버거",
  "씨푸드버거",
];

const LOCAL_PATTY_BADGE_SRC: Record<string, string> = {
  닭고기: "/badges/badge_chicken.png",
  소고기: "/badges/badge_beef.png",
  콩고기: "/badges/badge_soy.png",
  쉬림프: "/badges/badge_shrimp.png",
};

// DB 컬럼 추가 전 임시 판별 기준
const RECOMMENDED_MENU_IDS = new Set<number>([1, 3, 5, 7]);
const NEW_MENU_COUNT = 6;

export default function MenuCatalog({
  initialMenus,
  pattyBadges = [],
}: MenuCatalogProps) {
  const [selectedMajor, setSelectedMajor] = useState<MajorCategory>("전체");
  const [selectedCategory, setSelectedCategory] =
    useState<Menucategory>("전체");
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const badgeImageMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const badge of pattyBadges) {
      if (badge.image_url) {
        map.set(badge.name.trim(), badge.image_url);
      }
    }
    return map;
  }, [pattyBadges]);

  const getCardBadges = (menu: Menu) => {
    const names = new Set<string>();
    const category = (menu.category ?? "").trim();
    const text = `${category} ${menu.name}`;

    if (category === "치킨버거" || /치킨|닭/.test(text)) names.add("닭고기");
    if (category === "소고기버거" || /소고기|비프|불고기/.test(text)) {
      names.add("소고기");
    }
    if (category === "콩고기버거" || /콩고기|베지/.test(text)) {
      names.add("콩고기");
    }
    if (category === "씨푸드버거" || /새우|쉬림프|씨푸드/.test(text)) {
      names.add("쉬림프");
    }

    return Array.from(names).map((name) => ({
      name,
      imageUrl: LOCAL_PATTY_BADGE_SRC[name] ?? badgeImageMap.get(name) ?? null,
    }));
  };

  const burgerMenus = useMemo(
    () =>
      initialMenus.filter(
        (menu) => (menu.menu_type ?? "").trim().toLowerCase() === "burger",
      ),
    [initialMenus],
  );

  const newMenuIds = useMemo(() => {
    const sortedIds = [...burgerMenus]
      .sort((a, b) => b.id - a.id)
      .slice(0, NEW_MENU_COUNT)
      .map((menu) => menu.id);
    return new Set<number>(sortedIds);
  }, [burgerMenus]);

  const filteredMenus = useMemo(() => {
    return burgerMenus.filter((menu) => {
      if (selectedMajor === "추천메뉴" && !RECOMMENDED_MENU_IDS.has(menu.id)) {
        return false;
      }

      if (selectedMajor === "신상품" && !newMenuIds.has(menu.id)) {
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
  }, [
    burgerMenus,
    selectedMajor,
    newMenuIds,
    selectedCategory,
    normalizedQuery,
  ]);

  const handleResetFilters = () => {
    setSelectedMajor("전체");
    setSelectedCategory("전체");
    setSearchQuery("");
  };

  return (
    <div className="mx-auto w-full max-w-7xl bg-white">
      {/* 1단 탭: 대분류 (전체 / 추천메뉴 / 신상품) */}
      <div className="border-b border-[#8D262F]">
        <div className="flex items-end justify-between gap-3">
          <div className="flex items-center gap-2">
            {MAJOR_CATEGORIES.map((major) => {
              const isActive = selectedMajor === major;
              return (
                <button
                  key={major}
                  type="button"
                  onClick={() => {
                    setSelectedMajor(major);
                    setSelectedCategory("전체");
                  }}
                  className={`cursor-pointer rounded-t-lg px-8 py-3 text-base font-semibold transition-colors ${
                    isActive
                      ? "bg-[#8D262F] text-white"
                      : "text-gray-700 hover:text-[#8D262F]"
                  }`}
                >
                  {major}
                </button>
              );
            })}
          </div>
          <p className="shrink-0 whitespace-nowrap pb-2 text-sm text-gray-400">
            총 {filteredMenus.length}개
          </p>
        </div>
      </div>

      {/* 2단 탭: 소분류 (전체 / 치킨버거 / 소고기버거 / 콩고기버거 / 씨푸드버거) */}
      <div className="flex items-center gap-8 border-b border-gray-200 px-2 py-3">
        {SUB_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`cursor-pointer text-sm transition-colors ${
                isActive
                  ? "font-bold text-[#8D262F]"
                  : "font-medium text-gray-600 hover:text-[#8D262F]"
              }`}
            >
              {category}
            </button>
          );
        })}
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
                className="cursor-pointer text-[#8D262F] underline"
              >
                검색어 지우기
              </button>
            )}
            <button
              type="button"
              onClick={handleResetFilters}
              className="cursor-pointer text-gray-600 underline"
            >
              전체 필터 초기화
            </button>
          </div>
        </div>
      ) : (
        <section className="mt-6 grid grid-cols-4 gap-4">
          {filteredMenus.map((menu) => {
            const cardBadges = getCardBadges(menu);

            return (
              <article
                key={menu.id}
                className="flex flex-col rounded border border-[#D9D9D9] bg-white p-4 transition-colors hover:border-[#8D262F]"
              >
                <Link href={`/menu/${menu.id}`} className="flex flex-col">
                  {cardBadges.length > 0 && (
                    <div className="mb-2 flex flex-wrap items-center justify-end gap-1.5">
                      {cardBadges.map((badge) =>
                        badge.imageUrl ? (
                          <img
                            key={badge.name}
                            src={badge.imageUrl}
                            alt={`${badge.name} 패티 배지`}
                            title={badge.name}
                            className="h-8 w-8 shrink-0 rounded-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : null,
                      )}
                    </div>
                  )}

                  <div className="aspect-square w-full overflow-hidden rounded bg-[#D9D9D9]/40">
                    {menu.image_url ? (
                      <img
                        src={menu.image_url}
                        alt={menu.name}
                        className="h-full w-full object-cover"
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
            );
          })}
        </section>
      )}
    </div>
  );
}
