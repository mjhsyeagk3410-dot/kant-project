// 관리자 페이지 대시보드
export default async function AdminDashboardPage({
  searchParams,
}: PageProps<"/admin">) {
  const { range } = await searchParams;

  const days = range === "30" ? 30 : 7;

  return (
    <div>
      <h1 className="text-2xl font-bold">매출 대시보드</h1>

      {/* 요약 카드 4개 */}
      <section className="mt-6 grid grid-cols-4 gap-4">
        <div className="rounded-lg border p-4">회원 수</div>
        <div className="rounded-lg border p-4">상품 수</div>
        <div className="rounded-lg border p-4">오늘 주문 수</div>
        <div className="rounded-lg border p-4">매출 합계</div>
      </section>

      {/* 기간 필터 자리 */}
      <div className="mt-6 flex justify-end">
        <div className="rounded border px-3 py-1 text-sm">
          최근 7일 | 최근 30일
        </div>
      </div>

      {/* 일별 주문 수·매출 추이 */}
      <section className="mt-3 rounded-lg border p-4">
        <h2 className="font-bold">일별 주문 수·매출 추이</h2>
        <p className="text-xs text-gray-500">최근 {days}일</p>
        <div className="mt-3 grid grid-cols-2 gap-6">
          <div className="h-48 rounded bg-gray-50">주문 수 막대 차트</div>
          <div className="h-48 rounded bg-gray-50">매출 선 차트</div>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-4 gap-4">
        {/* 왼쪽 : 버거 패티별 판매 비율 (원형) */}
        <div className="rounded-lg border p-4">
          <h2 className="font-bold">버거 패티별 판매 비율</h2>
          <p className="text-xs text-gray-500">최근 {days}일</p>
          <div className="mt-3 h-56 rounded bg-gray-50">원형 그래프</div>
        </div>

        {/* 가운데 : 빵·음료·사이드·토핑 (2×2 세로 막대) */}
        <div className="col-span-2 rounded-lg border p-4">
          <h2 className="font-bold">빵·음료·사이드·토핑 판매 수량</h2>
          <p className="text-xs text-gray-500">최근 {days}일</p>
          <div className="mt-3 grid grid-cols-2 gap-4">
            <div className="h-28 rounded bg-gray-50">빵 (5종)</div>
            <div className="h-28 rounded bg-gray-50">음료 (4종)</div>
            <div className="h-28 rounded bg-gray-50">사이드 (3종)</div>
            <div className="h-28 rounded bg-gray-50">토핑 (4종)</div>
          </div>
        </div>

        {/* 오른쪽 : 인기 상품 TOP 5 (가로 막대) */}
        <div className="rounded-lg border p-4">
          <h2 className="font-bold">인기 상품 TOP 5</h2>
          <p className="text-xs text-gray-500">최근 {days}일</p>
          <div className="mt-3 h-56 rounded bg-gray-50">가로 막대 그래프</div>
        </div>
      </section>

      {/* 최근 주문 5건 : 기간과 상관없음 */}
      <section className="mt-4 rounded-lg border p-4">
        <h2 className="font-bold">최근 주문 5건</h2>
      </section>
    </div>
  );
}
