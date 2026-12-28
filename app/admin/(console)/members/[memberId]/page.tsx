// 회원 관리 : 회원 상세

import Link from "next/link";
import { notFound } from "next/navigation";
import EmptyState from "@/components/admin/EmptyState";
import InfoRow from "@/components/admin/InfoRow";
import MemberActiveButton from "@/components/admin/MemberActiveButton";
import MemberStatusBadge from "@/components/admin/MemberStatusBadge";
import OrderStatusText from "@/components/admin/OrderStatusText";
import Pagination from "@/components/admin/Pagination";
import { ORDER_STATUSES } from "@/constants/admin";
import { getPage, getParam, makeHref } from "@/lib/adminList";
import { getMemberDetail } from "@/lib/api/adminMembers";
import { getOrders } from "@/lib/api/adminOrders";
import dayjs, { SEOUL } from "@/lib/dayjs";

const GENDERS: Record<string, string> = { male: "남성", female: "여성" };

const BOX = "rounded-lg border border-gray-300 bg-white p-6";

// 요약 상자 하나 (총 주문 · 총 결제액 · 평균 주문 금액 · 최근 주문일)
function SummaryBox({ label, value }: { label: string; value: string }) {
  return (
    <div className={BOX}>
      <p className="text-base text-gray-600">{label}</p>
      <p className="mt-2 text-xl font-bold">{value}</p>
    </div>
  );
}

export default async function AdminMemberDetailPage({
  params,
  searchParams,
}: PageProps<"/admin/members/[memberId]">) {
  const { memberId } = await params;
  if (!/^\d{1,9}$/.test(memberId)) notFound(); // 숫자가 아니면 없는 회원

  const member = await getMemberDetail(Number(memberId));
  if (!member) notFound();

  // 이 회원의 주문 (목록 화면의 조건과 안 섞이게 이름을 다르게 씀)
  const query = await searchParams;
  const orderStatus = getParam(query, "orderStatus");
  const { orders, allCount, page, totalPages } = await getOrders({
    status: orderStatus,
    q: "",
    from: "",
    to: "",
    page: getPage(query, "orderPage"),
    memberId: member.id,
  });

  const path = `/admin/members/${member.id}`;
  // 주문 상태 버튼 : "" = 전체
  const filters = ["", ...ORDER_STATUSES];
  const selected = ORDER_STATUSES.includes(orderStatus) ? orderStatus : "";

  // 평균 주문 금액 (주문이 없으면 0으로 나누게 되니 0원)
  const average =
    member.orderCount > 0
      ? Math.round(member.totalSpent / member.orderCount)
      : 0;

  return (
    <div>
      <Link
        href={makeHref("/admin/members", query, {
          orderStatus: "",
          orderPage: "",
        })}
        className="text-base text-gray-600"
      >
        ← 회원 목록
      </Link>
      <h1 className="mt-2 text-2xl font-bold">회원 상세</h1>

      {/* 프로필 */}
      <section className={`mt-6 flex items-center gap-6 ${BOX}`}>
        <div
          aria-hidden="true"
          className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F7E8EA] text-2xl font-bold text-[#8D262F]"
        >
          {member.name.charAt(0)}
        </div>
        <div>
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold">{member.name}</h2>
            <MemberStatusBadge status={member.status} />
          </div>
          <p className="mt-2 text-sm text-gray-600">
            {member.userId} · 회원번호 M-{String(member.id).padStart(4, "0")} ·
            가입일{" "}
            {member.joinedAt
              ? dayjs(member.joinedAt).tz(SEOUL).format("YYYY-MM-DD")
              : "-"}
          </p>
        </div>
        <div className="ml-auto">
          <MemberActiveButton
            memberId={member.id}
            name={member.name}
            status={member.status}
          />
        </div>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-4">
        {/* 회원 정보 (관리자는 보기만) */}
        <section className={BOX}>
          <h2 className="border-b border-gray-300 pb-3 text-xl font-bold">
            회원 정보
          </h2>
          <dl className="mt-3">
            <InfoRow label="연락처">{member.phone ?? "-"}</InfoRow>
            <InfoRow label="주소">{member.address ?? "-"}</InfoRow>
            <InfoRow label="생년월일">{member.birthDate ?? "-"}</InfoRow>
            <InfoRow label="성별">
              {member.gender ? (GENDERS[member.gender] ?? "-") : "-"}
            </InfoRow>
          </dl>
        </section>

        {/* 주문 요약 (취소 제외) */}
        <section className="grid grid-cols-2 gap-4">
          <SummaryBox
            label="총 주문 (취소 제외)"
            value={`${member.orderCount.toLocaleString("ko-KR")}건`}
          />
          <SummaryBox
            label="총 결제액 (취소 제외)"
            value={`${member.totalSpent.toLocaleString("ko-KR")}원`}
          />
          <SummaryBox
            label="평균 주문 금액"
            value={`${average.toLocaleString("ko-KR")}원`}
          />
          <SummaryBox
            label="최근 주문일"
            value={
              member.lastOrderedAt
                ? dayjs(member.lastOrderedAt).tz(SEOUL).format("YYYY-MM-DD")
                : "-"
            }
          />
        </section>
      </div>

      {/* 이 회원의 주문 내역 */}
      <section className={`mt-4 ${BOX}`}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">
            이 회원의 주문 내역
            <span className="ml-3 text-base text-[#8D262F]">
              {allCount.toLocaleString("ko-KR")}건
            </span>
          </h2>
          <nav className="flex overflow-hidden rounded-md border border-gray-300 text-base">
            {filters.map((name) => (
              <Link
                key={name}
                href={makeHref(path, query, {
                  orderStatus: name,
                  orderPage: "",
                })}
                scroll={false}
                aria-current={name === selected ? "page" : undefined}
                className={
                  name === selected
                    ? "bg-[#8D262F] px-5 py-1.5 font-bold text-white"
                    : "px-5 py-1.5 text-gray-700"
                }
              >
                {name || "전체"}
              </Link>
            ))}
          </nav>
        </div>

        {orders.length === 0 ? (
          <EmptyState
            title={
              selected ? `${selected} 주문이 없어요` : "아직 주문이 없어요"
            }
          />
        ) : (
          <table className="mt-4 w-full text-base">
            <thead>
              <tr className="border-t border-gray-900 bg-[#EDEDED]">
                <th className="py-3">주문번호</th>
                <th className="py-3">주문일시</th>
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
                  <td className="py-3.5">#{order.id}</td>
                  <td>
                    {dayjs(order.orderedAt).tz(SEOUL).format("YY.MM.DD HH:mm")}
                  </td>
                  <td className="text-left">{order.summary}</td>
                  <td className="text-right">
                    {order.totalPrice.toLocaleString("ko-KR")}원
                  </td>
                  <td>
                    <OrderStatusText status={order.status} />
                  </td>
                  <td>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      aria-label={`주문 #${order.id} 상세`}
                      className="text-sm text-gray-600 hover:underline"
                    >
                      상세 →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <Pagination
          path={path}
          params={query}
          page={page}
          totalPages={totalPages}
          pageKey="orderPage"
        />
      </section>
    </div>
  );
}
