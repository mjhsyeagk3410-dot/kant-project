// 관리자 페이지 대시보드

import { Suspense } from "react";
import Link from "next/link";
import PeriodFilter from "@/components/admin/PeriodFilter";
import SummaryCard from "@/components/admin/SummaryCard";
import DailyChart from "@/components/admin/DailyChart";
import PattyChart from "@/components/admin/PattyChart";
import MenuTypeChart from "@/components/admin/MenuTypeChart";
import TopProductChart from "@/components/admin/TopProductChart";
import RecentOrderTable from "@/components/admin/RecentOrderTable";
import EmptyState from "@/components/admin/EmptyState";
import DashboardSkeleton from "@/components/admin/DashboardSkeleton";
import {
  getDailyStats,
  getMemberCount,
  getMenuTypeStats,
  getNewMemberCount,
  getPattyStats,
  getProductCounts,
  getRecentOrders,
  getTodayOrderCount,
  getTopProducts,
  getTotalSales,
} from "@/lib/api/admin";
import {
  getDashboardPeriod,
  getRecentRange,
  getToday,
} from "@/lib/dashboardPeriod";

export default function AdminDashboardPage({
  searchParams,
}: PageProps<"/admin">) {
  return (
    <div>
      {/* 페이지 이름 : 24 Bold */}
      <h1 className="text-2xl font-bold">매출 대시보드</h1>

      {/* 데이터를 가져오는 동안 회색 상자(스켈레톤)를 먼저 보여줌 */}
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// 대시보드 내용 : DB 에서 데이터를 가져와서 그림
async function Dashboard({
  searchParams,
}: Pick<PageProps<"/admin">, "searchParams">) {
  // 차트 기간 : 최근 7일 · 최근 30일 · 날짜 선택(특정 n일)
  const period = getDashboardPeriod(await searchParams);
  const { range } = period;

  // 카드 4개 (기간과 상관없음)
  const memberCount = await getMemberCount();
  const newMemberCount = await getNewMemberCount(); // 어제보다 늘어난 회원 수
  const products = await getProductCounts(); // { burger, side, drink }
  const todayOrderCount = await getTodayOrderCount();
  const totalSales = await getTotalSales();

  // 차트 4곳 (기간 적용)
  const dailyStats = await getDailyStats(range);
  const pattyStats = await getPattyStats(range);
  const menuTypeStats = await getMenuTypeStats(range);
  const topProducts = await getTopProducts(range);

  // 어제, 오늘 (차트 기간과 상관없이 항상 최근 2일)
  const [yesterday, today] = await getDailyStats(getRecentRange(2));

  // 최근 주문 5건 (기간과 상관없음)
  const recentOrders = await getRecentOrders();

  // 데이터가 없는지 확인
  const isPattyEmpty = pattyStats.every((item) => item.count === 0);
  const isMenuTypeEmpty = [
    ...menuTypeStats.bread,
    ...menuTypeStats.drink,
    ...menuTypeStats.side,
    ...menuTypeStats.topping,
  ].every((item) => item.count === 0);
  const isTopEmpty = topProducts.length === 0;
  const isRecentEmpty = recentOrders.length === 0; // 주문이 한 건도 없음
  const productCount = products.burger + products.side + products.drink;

  return (
    <>
      {/* 요약 카드 4개 */}
      <section className="mt-6 grid grid-cols-4 gap-4">
        <SummaryCard
          label="회원 수"
          value={memberCount}
          unit="명"
          sub="전체 회원"
          diff={newMemberCount}
          empty={memberCount === 0}
        />
        <SummaryCard
          label="상품 수"
          value={productCount}
          unit="개"
          sub={`버거 ${products.burger} · 사이드 ${products.side} · 음료 ${products.drink}`}
          empty={productCount === 0}
        />
        <SummaryCard
          label="오늘 주문 수"
          value={todayOrderCount}
          unit="건"
          sub="오늘 기준"
          diff={today.orders - yesterday.orders}
          empty={isRecentEmpty}
        />
        <SummaryCard
          label="매출 합계"
          value={totalSales}
          unit="원"
          sub={`오늘 ${today.sales.toLocaleString("ko-KR")}원`}
          empty={isRecentEmpty}
        />
      </section>

      {/* 기간 필터 */}
      <div className="mt-8 flex justify-end">
        <PeriodFilter
          type={period.type}
          from={period.type === "custom" ? range.from : ""}
          to={period.type === "custom" ? range.to : ""}
          today={getToday()}
        />
      </div>

      {/* 일별 주문 수·매출 추이 */}
      <section className="mt-3 rounded-lg border border-gray-300 bg-white p-5">
        <DailyChart
          data={dailyStats}
          label={period.label}
          description={period.description}
          showMonthButton={period.days < 30}
        />
      </section>

      {/* 차트 3칸 (1 : 2 : 1) */}
      <section className="mt-4 grid grid-cols-4 gap-4">
        <div className="rounded-lg border border-gray-300 bg-white p-5">
          <h2 className="text-xl font-bold">버거 패티별 판매 비율</h2>
          <p className="mt-1 text-sm text-gray-500">{period.description}</p>
          {isPattyEmpty ? (
            <EmptyState />
          ) : (
            <div className="mt-3">
              <PattyChart data={pattyStats} />
            </div>
          )}
        </div>

        <div className="col-span-2 rounded-lg border border-gray-300 bg-white p-5">
          <h2 className="text-xl font-bold">빵·음료·사이드·토핑 판매 수량</h2>
          <p className="mt-1 text-sm text-gray-500">{period.description}</p>
          {isMenuTypeEmpty ? (
            <EmptyState />
          ) : (
            <MenuTypeChart data={menuTypeStats} />
          )}
        </div>

        <div className="rounded-lg border border-gray-300 bg-white p-5">
          <h2 className="text-xl font-bold">인기 상품 TOP 5</h2>
          <p className="mt-1 text-sm text-gray-500">{period.description}</p>
          {isTopEmpty ? <EmptyState /> : <TopProductChart data={topProducts} />}
        </div>
      </section>

      {/* 최근 주문 5건 */}
      <section className="mt-4 rounded-lg border border-gray-300 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">최근 주문 5건</h2>
          <Link
            href="/admin/orders"
            className="text-sm text-gray-600 hover:underline"
          >
            주문 관리로 이동 →
          </Link>
        </div>
        {isRecentEmpty ? (
          <EmptyState
            title="최근 주문이 없어요"
            description="주문이 들어오면 여기에 표시됩니다."
          />
        ) : (
          <RecentOrderTable orders={recentOrders} />
        )}
      </section>
    </>
  );
}
