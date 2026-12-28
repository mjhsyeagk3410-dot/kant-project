// 회색 상자 하나 (크기는 className 으로 정함)
function Gray({ className }: { className: string }) {
  return <div className={`rounded bg-[#ECECEC] ${className}`} />;
}

const WRAP = "animate-pulse motion-reduce:animate-none";

// 목록 화면 로딩 : 제목 + 탭 + 검색 + 표 10줄
export function ListSkeleton() {
  return (
    <div role="status" aria-label="불러오는 중" className={WRAP}>
      <Gray className="h-8 w-40" />
      <div className="mt-6 flex gap-8 border-b border-gray-300 pb-3">
        {[1, 2, 3, 4, 5].map((tab) => (
          <Gray key={tab} className="h-6 w-16" />
        ))}
      </div>
      <div className="mt-6 flex justify-between">
        <Gray className="h-11 w-96" />
        <Gray className="h-11 w-80" />
      </div>
      <Gray className="mt-8 h-12" />
      <div className="mt-6 space-y-8">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((line) => (
          <Gray key={line} className="h-6" />
        ))}
      </div>
    </div>
  );
}

// 상세 화면 로딩 : 제목 + 큰 상자들
export function DetailSkeleton() {
  return (
    <div role="status" aria-label="불러오는 중" className={WRAP}>
      <Gray className="h-5 w-24" />
      <Gray className="mt-3 h-8 w-56" />
      <Gray className="mt-6 h-40" />
      <div className="mt-6 grid grid-cols-2 gap-6">
        <Gray className="h-64" />
        <Gray className="h-64" />
      </div>
      <Gray className="mt-6 h-80" />
    </div>
  );
}
