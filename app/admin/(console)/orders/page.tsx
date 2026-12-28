// 주문 관리 : 주문 목록

import Link from "next/link";
import EmptyState from "@/components/admin/EmptyState";
import FilterTabs from "@/components/admin/FilterTabs";
import { DateRangeFilter, SearchInput } from "@/components/admin/ListFilters";
import OrderStatusText from "@/components/admin/OrderStatusText";
import Pagination from "@/components/admin/Pagination";
import PeriodButtons from "@/components/admin/PeriodButtons";
import { ORDER_STATUSES } from "@/constants/admin";
import { getDateParam, getPage, getParam, makeHref } from "@/lib/adminList";
import { getOrders } from "@/lib/api/adminOrders";
import dayjs, { SEOUL } from "@/lib/dayjs";

const PATH = "/admin/orders";

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  const params = await searchParams;
  const status = getParam(params, "status");
  const from = getDateParam(params, "from");
  const to = getDateParam(params, "to");

  const { orders, counts, allCount, total, page, totalPages } = await getOrders(
    { status, q: getParam(params, "q"), from, to, page: getPage(params) },
  );

  // 탭 : 전체 · 결제완료 · 배송중 · 배송완료 · 취소
  const tabs = [
    {
      label: "전체",
      count: allCount,
      href: makeHref(PATH, params, { status: "", page: "" }),
      active: !ORDER_STATUSES.includes(status),
    },
    ...ORDER_STATUSES.map((name) => ({
      label: name,
      count: counts[name] ?? 0,
      href: makeHref(PATH, params, { status: name, page: "" }),
      active: status === name,
    })),
  ];

  // 기간 버튼 : days 일 전부터 오늘까지 (7일 = 오늘 + 지난 6일)
  const today = dayjs().tz(SEOUL);
  const todayText = today.format("YYYY-MM-DD");
  const periodButton = (label: string, days: number) => {
    const start = today.subtract(days - 1, "day").format("YYYY-MM-DD");
    return {
      label,
      href: makeHref(PATH, params, { from: start, to: todayText, page: "" }),
      active: from === start && to === todayText,
    };
  };
  const periods = [
    {
      label: "전체",
      href: makeHref(PATH, params, { from: "", to: "", page: "" }),
      active: !from && !to,
    },
    periodButton("오늘", 1),
    periodButton("7일", 7),
    periodButton("30일", 30),
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">주문 관리</h1>
      <FilterTabs tabs={tabs} />

      {/* 주문일 · 기간 버튼 · 검색 */}
      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <DateRangeFilter label="주문일" />
          <PeriodButtons items={periods} />
        </div>
        <SearchInput placeholder="주문번호 또는 회원 이름으로 검색" />
      </div>

      <p className="mt-6 text-base text-gray-600">
        총 {total.toLocaleString("ko-KR")}건
      </p>

      {orders.length === 0 ? (
        <EmptyState
          title="조건에 맞는 주문이 없어요"
          description="검색어나 주문일을 확인해 주세요."
        />
      ) : (
        <table className="mt-3 w-full text-base">
          <thead>
            <tr className="border-t border-gray-900 bg-[#EDEDED]">
              <th className="py-3">주문번호</th>
              <th className="py-3">주문일시</th>
              <th className="py-3">회원</th>
              <th className="py-3 text-left">주문 메뉴</th>
              <th className="py-3 text-right">결제 금액</th>
              <th className="py-3">상태</th>
              <th className="py-3">관리</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-b border-gray-200 text-center"
              >
                <td className="py-4">#{order.id}</td>
                <td>
                  {dayjs(order.orderedAt).tz(SEOUL).format("YY.MM.DD HH:mm")}
                </td>
                <td>{order.memberName}</td>
                <td className="text-left">{order.summary}</td>
                <td className="text-right">
                  {order.totalPrice.toLocaleString("ko-KR")}원
                </td>
                <td>
                  <OrderStatusText status={order.status} />
                </td>
                <td>
                  <Link
                    href={makeHref(`${PATH}/${order.id}`, params)}
                    aria-label={`주문 #${order.id} 상세`}
                    className="inline-block rounded-md border border-gray-300 bg-white px-5 py-1.5 text-sm hover:bg-gray-50"
                  >
                    상세
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Pagination
        path={PATH}
        params={params}
        page={page}
        totalPages={totalPages}
      />
    </div>
  );
}
