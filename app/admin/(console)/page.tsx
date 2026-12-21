// 관리자 페이지 대시보드

import PeriodFilter from "@/components/admin/PeriodFilter";
import SummaryCard from "@/components/admin/SummaryCard";
import DailyChart from "@/components/admin/DailyChart";
import PattyChart from "@/components/admin/PattyChart";
import MenuTypeChart from "@/components/admin/MenuTypeChart";
import TopProductChart from "@/components/admin/TopProductChart";
import RecentOrderTable from "@/components/admin/RecentOrderTable";
import EmptyState from "@/components/admin/EmptyState";
import { getProductCount } from "@/lib/api/admin";
import {
  getDummyDailyStats,
  getDummyMenuTypeStats,
  getDummyPattyStats,
  getDummyRecentOrders,
  getDummyTopProducts,
} from "@/lib/api/admin-dummy";

export default async function AdminDashboardPage({
  searchParams,
}: PageProps<"/admin">) {
  const { range } = await searchParams;
  const days = range === "30" ? 30 : 7;

  // 실제 DB 조회
  const productCount = await getProductCount();

  // 가짜 데이터 (주문 테이블이 생기면 admin.ts 의 진짜 함수로 교체)
  const dailyStats = getDummyDailyStats(days);
  const pattyStats = getDummyPattyStats(days);
  const menuTypeStats = getDummyMenuTypeStats(days);
  const topProducts = getDummyTopProducts(days);
  const recentOrders = getDummyRecentOrders();

  // 데이터가 없는지 확인 (빈 배열이거나 숫자가 전부 0 이면 true)
  const isDailyEmpty = dailyStats.every((day) => day.orders === 0);
  const isPattyEmpty = pattyStats.every((item) => item.count === 0);
  const isMenuTypeEmpty = [
    ...menuTypeStats.bread,
    ...menuTypeStats.drink,
    ...menuTypeStats.side,
    ...menuTypeStats.topping,
  ].every((item) => item.count === 0);
  const isTopEmpty = topProducts.length === 0;
  const isRecentEmpty = recentOrders.length === 0;

  return (
    <div>
      <h1 className="text-2xl font-bold">매출 대시보드</h1>

      {/* 요약 카드 4개 : 기간과 상관없음 */}
      <section className="mt-6 grid grid-cols-4 gap-4">
        <SummaryCard label="회원 수" value={128} unit="명" sub="전체 회원" />
        <SummaryCard
          label="상품 수"
          value={productCount}
          unit="개"
          sub="버거·사이드·음료"
        />
        <SummaryCard
          label="오늘 주문 수"
          value={23}
          unit="건"
          sub="오늘 기준"
        />
        <SummaryCard
          label="매출 합계"
          value={4862300}
          unit="원"
          sub="전체 누적"
        />
      </section>

      {/* 기간 필터 */}
      <div className="mt-6 flex justify-end">
        <PeriodFilter days={days} />
      </div>

      {/* 일별 주문 수·매출 추이 */}
      <section className="mt-3 rounded-lg border p-4">
        <h2 className="font-bold">일별 주문 수·매출 추이</h2>
        <p className="text-xs text-gray-500">최근 {days}일</p>
        {isDailyEmpty ? <EmptyState /> : <DailyChart data={dailyStats} />}
      </section>

      {/* 차트 3칸 (1 : 2 : 1) */}
      <section className="mt-4 grid grid-cols-4 gap-4">
        <div className="rounded-lg border p-4">
          <h2 className="font-bold">버거 패티별 판매 비율</h2>
          <p className="text-xs text-gray-500">최근 {days}일</p>
          {isPattyEmpty ? (
            <EmptyState />
          ) : (
            <div className="mt-3">
              <PattyChart data={pattyStats} />
            </div>
          )}
        </div>

        <div className="col-span-2 rounded-lg border p-4">
          <h2 className="font-bold">빵·음료·사이드·토핑 판매 수량</h2>
          <p className="text-xs text-gray-500">최근 {days}일</p>
          {isMenuTypeEmpty ? (
            <EmptyState />
          ) : (
            <MenuTypeChart data={menuTypeStats} />
          )}
        </div>

        <div className="rounded-lg border p-4">
          <h2 className="font-bold">인기 상품 TOP 5</h2>
          <p className="text-xs text-gray-500">최근 {days}일</p>
          {isTopEmpty ? <EmptyState /> : <TopProductChart data={topProducts} />}
        </div>
      </section>

      {/* 최근 주문 5건 : 기간과 상관없음 */}
      <section className="mt-4 rounded-lg border p-4">
        <h2 className="font-bold">최근 주문 5건</h2>
        {isRecentEmpty ? (
          <EmptyState message="최근 주문이 없어요" />
        ) : (
          <RecentOrderTable orders={recentOrders} />
        )}
      </section>
    </div>
  );
}
