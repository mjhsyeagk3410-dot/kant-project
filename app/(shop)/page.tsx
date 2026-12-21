"use client";

import { Menus, Menucategory } from "@/types/menu";
import { useState } from "react";

const menus: Menus = [
  {
    id: 1,
    name: "치킨버거",
    price: 1000,
    category: "치킨버거",
    description: "치킨패티가 들어간 버거",
  },
  {
    id: 2,
    name: "소고기버거",
    price: 1000,
    category: "소고기버거",
    description: "소고기패티가 들어간 버거",
  },
  {
    id: 3,
    name: "돼지버거",
    price: 1000,
    category: "돼지버거",
    description: "돼지패티가 들어간 버거",
  },
  {
    id: 4,
    name: "씨푸드버거",
    price: 1000,
    category: "씨푸드버거",
    description: "씨푸드패티가 들어간 버거",
  },
];

export default function Home() {
  const [selectedCategory, setselectedCategory] = useState<
    Menucategory | "전체"
  >("전체");
  const filteredMenus =
    selectedCategory === "전체"
      ? menus
      : menus.filter((menu) => menu.category === selectedCategory);
  return (
    <>
      <div className="flex items-center justify-between border-b pb-3">
        <div className="flex items-center gap-10">
          <button onClick={() => setselectedCategory("전체")}>전체</button>
          <button
            onClick={() => setselectedCategory("치킨버거")}
            className="cursor-pointer"
          >
            치킨버거
          </button>
          <button
            onClick={() => setselectedCategory("소고기버거")}
            className="cursor-pointer"
          >
            소고기버거
          </button>
          <button
            onClick={() => setselectedCategory("돼지버거")}
            className="cursor-pointer"
          >
            돼지버거
          </button>
          <button
            onClick={() => setselectedCategory("씨푸드버거")}
            className="cursor-pointer"
          >
            씨푸드버거
          </button>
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
            <div className="w-full aspect-square overflow-hidden bg-gray-200"></div>
            <h2>{menu.name}</h2>
            <p>{menu.price}원</p>
            <p>{menu.description}</p>
          </article>
        ))}
      </section>
    </>
  );
}
