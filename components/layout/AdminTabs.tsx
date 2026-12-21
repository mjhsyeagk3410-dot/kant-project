"use client";

import Link from "next/link";
// usePathname = 지금 브라우저 주소의 경로 부분을 알려주는 Next.js Hook
import { usePathname } from "next/navigation";

// 상단 탭 목록
const ADMIN_TABS = [
  { label: "관리자페이지", href: "/admin/products" },
  { label: "매출 대시보드", href: "/admin" },
];

// 관리자 상단 가로 탭
export default function AdminTabs() {
  const pathname = usePathname();

  return (
    // 1-1 레이아웃의 <nav> 를 이 컴포넌트로 옮겨 옴
    // 가로 배치, 탭 사이 간격, 아래 빨간 줄, 왼쪽 여백
    <nav className="mt-3 flex gap-1.5 border-b border-red-800 pl-7">
      {ADMIN_TABS.map((tab) => {
        // 이 탭이 지금 선택된 탭인지 계산
        const isActive =
          tab.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            // 선택된 탭 : 위쪽 모서리 둥글게, 진한 빨강 배경, 흰 굵은 글씨
            // 나머지 탭 : 배경 없이 회색 글씨
            className={
              isActive
                ? "rounded-t-md bg-red-800 px-5 py-1.5 text-sm font-bold text-white"
                : "px-5 py-1.5 text-sm text-gray-800"
            }
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
