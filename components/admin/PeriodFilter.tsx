import Link from "next/link";

// 기간 버튼 목록
const PERIODS = [
  { label: "최근 7일", days: 7 },
  { label: "최근 30일", days: 30 },
];

// days : page.tsx 가 주소에서 읽은 현재 기간 (7 또는 30)을 받아옴
export default function PeriodFilter({ days }: { days: number }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-gray-500">차트 기간</span>

      {/* 버튼 2개를 테두리 하나로 묶은 상자 */}
      <div className="flex overflow-hidden rounded border">
        {PERIODS.map((period) => (
          <Link
            key={period.days}
            href={`/admin?range=${period.days}`}
            className={
              period.days === days
                ? "bg-red-800 px-3 py-1 font-bold text-white" // 지금 선택된 기간
                : "px-3 py-1 text-gray-700" // 선택 안 된 기간
            }
          >
            {period.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
