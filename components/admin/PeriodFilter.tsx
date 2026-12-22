import Link from "next/link";

// 기간 버튼 목록
const PERIODS = [
  { label: "최근 7일", days: 7 },
  { label: "최근 30일", days: 30 },
];

export default function PeriodFilter({ days }: { days: number }) {
  return (
    <div className="flex items-center gap-3">
      {/* 설명 14 */}
      <span className="text-sm text-gray-500">차트 기간</span>

      <div className="flex overflow-hidden rounded-md border border-gray-300">
        {PERIODS.map((period) => (
          <Link
            key={period.days}
            href={`/admin?range=${period.days}`}
            className={
              period.days === days
                ? "bg-[#8D262F] px-4 py-1.5 text-base font-bold text-white" // 선택됨 : 메인컬러
                : "bg-white px-4 py-1.5 text-base text-gray-700" // 선택 안 됨 : 기본컬러
            }
          >
            {period.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
