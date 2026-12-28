import Link from "next/link";

type EmptyStateProps = {
  title?: string; // 굵은 안내 문구
  description?: string; // 아래 설명 (없으면 안 나옴)
  showMonthButton?: boolean; // "최근 30일 보기" 버튼을 보여줄지
};

// 데이터가 없을 때 차트·표 대신 보여줄 화면
export default function EmptyState({
  title = "판매 데이터가 없어요",
  description,
  showMonthButton = false,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center py-8 text-center">
      {/* 막대 차트 모양 아이콘 */}
      <svg width="80" height="64" viewBox="0 0 80 64" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="78"
          height="62"
          rx="6"
          fill="none"
          stroke="#C8C8C8"
          strokeWidth="2"
        />
        <rect x="16" y="32" width="10" height="22" rx="1" fill="#D5D5D5" />
        <rect x="34" y="20" width="10" height="34" rx="1" fill="#D5D5D5" />
        <rect x="52" y="40" width="10" height="14" rx="1" fill="#D5D5D5" />
      </svg>

      <p className="mt-7 text-[17px] font-bold">{title}</p>
      {description && (
        <p className="mt-2 text-sm text-gray-600">{description}</p>
      )}

      {showMonthButton && (
        <Link
          href="/admin?range=30"
          className="mt-6 flex h-11 w-40 items-center justify-center rounded-lg border border-gray-900 text-sm hover:bg-gray-50"
        >
          최근 30일 보기
        </Link>
      )}
    </div>
  );
}
