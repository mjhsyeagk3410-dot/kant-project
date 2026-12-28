import Link from "next/link";

type PeriodButton = { label: string; href: string; active: boolean };

// 기간 빠른 선택 (전체 · 오늘 · 7일 · 30일)
export default function PeriodButtons({ items }: { items: PeriodButton[] }) {
  return (
    <div className="flex h-11 overflow-hidden rounded-md border border-gray-300 text-base">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={item.active ? "true" : undefined}
          className={`flex items-center px-4 ${
            item.active ? "bg-[#8D262F] font-bold text-white" : "text-gray-700"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
