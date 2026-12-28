// 회색 상자 하나 (크기는 className 으로 정함)
function Gray({ className }: { className: string }) {
  return <div className={`rounded bg-[#ECECEC] ${className}`} />;
}

// 일별 차트 자리의 막대 높이 (px)
const BAR_HEIGHTS = [90, 120, 100, 140, 170, 190, 70];

// 테두리 상자 (실제 카드와 같은 모양)
const BOX = "rounded-lg border border-gray-300 bg-white p-5";

// 대시보드 로딩 화면 : 실제 화면과 같은 자리·크기의 회색 상자
export default function DashboardSkeleton() {
  return (
    <div role="status" className="animate-pulse motion-reduce:animate-none">
      {/* 요약 카드 4개 */}
      <div className="mt-6 grid grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((card) => (
          <div key={card} className={`h-[126px] ${BOX}`}>
            <Gray className="mt-1 h-3.5 w-[90px]" />
            <Gray className="mt-3 h-[30px] w-[150px]" />
            <Gray className="mt-3 h-3 w-[120px]" />
          </div>
        ))}
      </div>

      {/* 기간 필터 */}
      <div className="mt-8 flex justify-end">
        <Gray className="h-[38px] w-[406px]" />
      </div>

      {/* 일별 주문 수·매출 추이 */}
      <div className={`mt-3 h-[396px] ${BOX}`}>
        <Gray className="mt-2 h-[18px] w-[220px]" />
        <div className="mt-16 grid grid-cols-2 items-end gap-6">
          {/* 왼쪽 : 막대 모양 */}
          <div className="flex items-end justify-around px-5">
            {BAR_HEIGHTS.map((height, index) => (
              <div
                key={index}
                className="w-10 rounded bg-[#ECECEC]"
                style={{ height }}
              />
            ))}
          </div>

          {/* 오른쪽 : 가로줄 + 안내 문구 */}
          <div className="relative h-[190px] px-5 pt-8">
            <Gray className="h-[3px]" />
            <p className="py-5 text-center text-[15px] text-gray-500">
              데이터를 불러오는 중…
            </p>
            <Gray className="h-[3px]" />
            <Gray className="mt-[60px] h-[3px]" />
          </div>
        </div>
      </div>

      {/* 차트 3칸 (1 : 2 : 1) */}
      <div className="mt-4 grid grid-cols-4 gap-4">
        {/* 패티 : 도넛 모양 + 범례 */}
        <div className={`h-[426px] ${BOX}`}>
          <Gray className="mt-1 h-[18px] w-40" />
          <div className="mx-auto mt-13 h-32 w-32 rounded-full border-[24px] border-[#ECECEC]" />
          <div className="mt-8 space-y-4">
            {[1, 2, 3, 4].map((line) => (
              <Gray key={line} className="h-4" />
            ))}
          </div>
        </div>

        {/* 빵·음료·사이드·토핑 : 작은 차트 4개 */}
        <div className={`col-span-2 h-[426px] ${BOX}`}>
          <Gray className="mt-1 h-[18px] w-56" />
          <div className="mt-13 grid grid-cols-2 gap-x-4 gap-y-10">
            {[1, 2, 3, 4].map((chart) => (
              <Gray key={chart} className="h-28" />
            ))}
          </div>
        </div>

        {/* 인기 상품 TOP 5 : 가로 막대 */}
        <div className={`h-[426px] ${BOX}`}>
          <Gray className="mt-1 h-[18px] w-32" />
          <div className="mt-13 space-y-7">
            <Gray className="h-4 w-full" />
            <Gray className="h-4 w-4/5" />
            <Gray className="h-4 w-3/5" />
            <Gray className="h-4 w-1/2" />
            <Gray className="h-4 w-2/5" />
          </div>
        </div>
      </div>

      {/* 최근 주문 5건 */}
      <div className={`mt-4 h-[347px] ${BOX}`}>
        <Gray className="mt-1 h-[18px] w-32" />
        <Gray className="mt-5 h-10" />
        <div className="mt-4 space-y-[29px]">
          {[1, 2, 3, 4, 5].map((line) => (
            <Gray key={line} className="h-4" />
          ))}
        </div>
      </div>
    </div>
  );
}
