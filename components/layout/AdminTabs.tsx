"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 상단 탭 4개 (label : 탭 글자, href : 누르면 갈 주소)
const ADMIN_TABS = [
  { label: "관리자페이지", href: "/admin/products" }, // 메뉴 관리 (서재홍)
  { label: "매출 대시보드", href: "/admin" }, // 대시보드 (나)
  { label: "회원목록", href: "/admin/members" }, // 회원 관리 (나)
  { label: "주문관리", href: "/admin/orders" }, // 주문 관리 (박정은)
];

export default function AdminTabs() {
  const pathname = usePathname();

  return (
    <nav className="mt-4 flex gap-2 border-b-2 border-[#8D262F] pl-7">
      {ADMIN_TABS.map((tab) => {
        // 대시보드(/admin)는 정확히 같을 때만, 나머지는 그 주소로 시작하면 선택
        const isActive =
          tab.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={
              isActive
                ? "rounded-t-md bg-[#8D262F] px-6 py-2 text-xl font-bold text-white"
                : "px-6 py-2 text-xl font-bold text-gray-800"
            }
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
