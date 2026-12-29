"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
  salesCountByMenuId?: Record<number, number>;
};

type MajorCategory = "전체" | "커스텀" | "추천메뉴" | "신상품";

const MAJOR_CATEGORIES: MajorCategory[] = [
  "전체",
  "커스텀",
  "추천메뉴",
  "신상품",
];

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
const CUSTOM_MENU_ID = 54;

type SortOption =
  | "popular"
  | "recommended"
  | "latest"
  | "priceAsc"
  | "priceDesc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "popular", label: "많이 팔린 순" },
  { value: "recommended", label: "추천순" },
  { value: "latest", label: "최신순" },
  { value: "priceAsc", label: "가격 낮은순" },
  { value: "priceDesc", label: "가격 높은순" },
];

export default function MenuCatalog({
  initialMenus,
  pattyBadges = [],
  salesCountByMenuId = {},
}: MenuCatalogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedMajor, setSelectedMajor] = useState<MajorCategory>("전체");
  const [selectedCategory, setSelectedCategory] =
    useState<Menucategory>("전체");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("recommended");

  const ITEMS_PER_PAGE = 8;

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (searchParams.get("reset") !== "1") return;

    queueMicrotask(() => {
      setSelectedMajor("전체");
      setSelectedCategory("전체");
      setSearchQuery("");
      setSortBy("recommended");
      setCurrentPage(1);
    });

    router.replace(pathname, { scroll: false });
  }, [searchParams, pathname, router]);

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

  const getCardBadge = (menu: Menu) => {
    if (menu.id === CUSTOM_MENU_ID) return null;

    const category = (menu.category ?? "").trim();

    let name: string | null = null;
    if (
      category === "치킨버거" ||
      category === "닭고기" ||
      category === "치킨"
    ) {
      name = "닭고기";
    } else if (category === "소고기버거" || category === "소고기") {
      name = "소고기";
    } else if (category === "콩고기버거" || category === "콩고기") {
      name = "콩고기";
    } else if (
      category === "씨푸드버거" ||
      category === "쉬림프" ||
      category === "새우" ||
      category === "씨푸드"
    ) {
      name = "쉬림프";
    }

    if (!name) return null;

    return {
      name,
      imageUrl: LOCAL_PATTY_BADGE_SRC[name] ?? badgeImageMap.get(name) ?? null,
    };
  };

  const burgerMenus = useMemo(() => {
    return initialMenus.filter(
      (menu) => (menu.menu_type ?? "").trim().toLowerCase() === "burger",
    );
  }, [initialMenus]);

  const newMenuIds = useMemo(() => {
    const sortedIds = [...burgerMenus]
      .sort(
        (a, b) =>
          (Date.parse(b.created_at ?? "") || 0) -
            (Date.parse(a.created_at ?? "") || 0) || b.id - a.id,
      )
      .slice(0, NEW_MENU_COUNT)
      .map((menu) => menu.id);
    return new Set<number>(sortedIds);
  }, [burgerMenus]);

  const filteredMenus = useMemo(() => {
    return burgerMenus.filter((menu) => {
      if (selectedMajor === "커스텀") {
        return menu.id === CUSTOM_MENU_ID;
      }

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

  const sortedMenus = useMemo(() => {
    const list = [...filteredMenus];

    switch (sortBy) {
      case "popular":
        return list.sort(
          (a, b) =>
            (salesCountByMenuId[b.id] ?? 0) - (salesCountByMenuId[a.id] ?? 0) ||
            a.id - b.id,
        );
      case "recommended":
        // 추천메뉴(RECOMMENDED_MENU_IDS)에 있는 메뉴 우선, 나머지는 id 오름차순
        return list.sort(
          (a, b) =>
            Number(RECOMMENDED_MENU_IDS.has(b.id)) -
              Number(RECOMMENDED_MENU_IDS.has(a.id)) || a.id - b.id,
        );
      case "latest":
        return list.sort(
          (a, b) =>
            (Date.parse(b.created_at ?? "") || 0) -
              (Date.parse(a.created_at ?? "") || 0) || b.id - a.id,
        );
      case "priceAsc":
        return list.sort((a, b) => a.price - b.price || a.id - b.id);
      case "priceDesc":
        return list.sort((a, b) => b.price - a.price || a.id - b.id);
      default:
        return list;
    }
  }, [filteredMenus, sortBy, newMenuIds, salesCountByMenuId]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedMenus.length / ITEMS_PER_PAGE),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedMenus = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return sortedMenus.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedMenus, safeCurrentPage]);

  const handleResetFilters = () => {
    setSelectedMajor("전체");
    setSelectedCategory("전체");
    setSearchQuery("");
    setSortBy("recommended");
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto w-full max-w-7xl bg-white pb-24">
      {/* 1단 탭: 대분류 (전체 / 커스텀 / 추천메뉴 / 신상품) */}
      <div className="border-b border-[#8D262F]/40">
        <div className="flex items-end justify-between gap-3">
          <div className="flex items-center gap-4">
            {MAJOR_CATEGORIES.map((major) => {
              const isActive = selectedMajor === major;
              return (
                <button
                  key={major}
                  type="button"
                  onClick={() => {
                    setSelectedMajor(major);
                    setSelectedCategory("전체");
                    setCurrentPage(1);
                  }}
                  className={`cursor-pointer rounded-t-xl px-5 py-2 text-sm font-semibold transition-colors ${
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
          <p className="shrink-0 whitespace-nowrap pb-2 text-sm text-gray-500">
            총 {filteredMenus.length}개
          </p>
        </div>
      </div>

      {/* 2단 영역: 소분류 + 검색창 한 줄 배치 */}
      <div className="mb-12 flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-6">
          {SUB_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setCurrentPage(1);
                }}
                className={`cursor-pointer text-sm transition-colors ${
                  isActive
                    ? "font-bold text-[#8D262F]"
                    : "text-gray-600 hover:text-[#8D262F]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption);
              setCurrentPage(1);
            }}
            aria-label="메뉴 정렬 기준"
            className="h-9 shrink-0 cursor-pointer rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 focus:border-[#8D262F] focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-72 lg:w-80">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="메뉴명을 검색해 보세요"
              className="w-full rounded-lg border border-gray-300 py-2 pl-4 pr-10 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#8D262F] focus:outline-none"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-600">
              🔍
            </span>
          </div>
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
                onClick={() => {
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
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
        <>
          <section className="mt-6 grid grid-cols-4 items-start gap-4">
            {paginatedMenus.map((menu) => {
              const cardBadge = getCardBadge(menu);
              const href =
                menu.id === CUSTOM_MENU_ID
                  ? "/menu/custom"
                  : `/menu/${menu.id}`;

              return (
                <Link
                  key={menu.id}
                  href={href}
                  className="flex flex-1 flex-col rounded border border-[#D9D9D9] bg-white p-4 transition-colors hover:border-[#8D262F]"
                >
                  <div className="mb-2 flex h-8 items-center justify-end">
                    {cardBadge?.imageUrl && (
                      <img
                        src={cardBadge.imageUrl}
                        alt={`${cardBadge.name} 패티 배지`}
                        title={cardBadge.name}
                        width={32}
                        height={32}
                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>

                  <div className="aspect-square w-full overflow-hidden rounded bg-[#D9D9D9]/40">
                    {menu.image_url ? (
                      <img
                        src={menu.image_url}
                        alt={menu.name}
                        width={400}
                        height={400}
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
              );
            })}
          </section>

          <nav
            aria-label="메뉴 페이지네이션"
            className="mt-10 flex items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={safeCurrentPage === 1}
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="cursor-pointer rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              이전
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
              (page) => {
                const isActive = page === safeCurrentPage;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => {
                      setCurrentPage(page);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`cursor-pointer rounded border px-3.5 py-1.5 text-sm font-semibold ${
                      isActive
                        ? "border-[#8D262F] bg-[#8D262F] text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-[#8D262F] hover:text-[#8D262F]"
                    }`}
                  >
                    {page}
                  </button>
                );
              },
            )}

            <button
              type="button"
              disabled={safeCurrentPage === totalPages}
              onClick={() => {
                setCurrentPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="cursor-pointer rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              다음
            </button>
          </nav>
        </>
      )}
    </div>
  );
}
