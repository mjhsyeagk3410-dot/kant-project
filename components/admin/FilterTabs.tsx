import Link from "next/link";

type FilterTab = {
  label: string; // 탭 글자
  count: number; // 옆에 나오는 개수
  href: string; // 누르면 갈 주소
  active: boolean; // 지금 선택된 탭인지
};

// 목록 위의 탭 (예 : 전체 41 · 버거 25 · 음료 4 …)
export default function FilterTabs({ tabs }: { tabs: FilterTab[] }) {
  return (
    <nav className="mt-6 flex gap-8 border-b border-gray-300">
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={`-mb-px border-b-[3px] px-1 pb-3 text-base ${
            tab.active
              ? "border-[#8D262F] font-bold text-[#8D262F]"
              : "border-transparent text-gray-800"
          }`}
        >
          {tab.label}
          <span className={`ml-2 ${tab.active ? "" : "text-gray-500"}`}>
            {tab.count.toLocaleString("ko-KR")}
          </span>
        </Link>
      ))}
    </nav>
  );
}
