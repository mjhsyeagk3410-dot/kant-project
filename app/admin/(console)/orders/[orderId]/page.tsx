// 주문 관리 : 주문 상세 + 상태 변경

import Link from "next/link";
import { notFound } from "next/navigation";
import InfoRow from "@/components/admin/InfoRow";
import OrderProgress from "@/components/admin/OrderProgress";
import OrderStatusControl from "@/components/admin/OrderStatusControl";
import OrderStatusText from "@/components/admin/OrderStatusText";
import { makeHref } from "@/lib/adminList";
import { getOrderDetail } from "@/lib/api/adminOrders";
import dayjs, { SEOUL } from "@/lib/dayjs";

const BOX = "rounded-lg border border-gray-300 bg-white p-6";

// 이력 왼쪽 점 색 (바뀐 뒤의 상태 기준)
const DOT_COLORS: Record<string, string> = {
  결제완료: "bg-[#2F6FEB]",
  배송중: "bg-[#E0A100]",
  배송완료: "bg-[#1E9E4A]",
  취소: "bg-gray-400",
};

const formatTime = (date: Date) =>
  dayjs(date).tz(SEOUL).format("YY.MM.DD HH:mm");

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: PageProps<"/admin/orders/[orderId]">) {
  const { orderId } = await params;
  if (!/^\d{1,9}$/.test(orderId)) notFound(); // 숫자가 아니면 없는 주문

  const order = await getOrderDetail(Number(orderId));
  if (!order) notFound();

  // 상태별 시각 : 그 상태로 가장 최근에 바뀐 시각 (이력이 없으면 결제완료 = 주문한 시각)
  // history 는 최신이 맨 앞이라, 처음 만난 값만 넣으면 가장 최근 시각이 남음
  const times: Record<string, string> = {};
  for (const item of order.history) {
    times[item.toStatus] ??= formatTime(item.changedAt);
  }
  times["결제완료"] ??= formatTime(order.orderedAt);

  const memberText = order.memberUserId
    ? `${order.memberName ?? "-"} (${order.memberUserId})`
    : "회원 정보 없음";

  return (
    <div>
      <Link
        href={makeHref("/admin/orders", await searchParams)}
        className="text-base text-gray-600"
      >
        ← 주문 목록
      </Link>
      <div className="mt-2 flex items-center gap-4">
        <h1 className="text-2xl font-bold">주문 상세 #{order.id}</h1>
        <OrderStatusText status={order.status} />
      </div>

      {/* 주문 상태 */}
      <section className={`mt-6 ${BOX}`}>
        <h2 className="text-xl font-bold">주문 상태</h2>
        <div className="mt-5 grid grid-cols-2 items-center gap-8">
          <OrderProgress status={order.status} times={times} />
          <div className="border-l border-gray-300 py-2 pl-8">
            {/* key : 상태가 바뀌면 고르기 상자를 새 상태로 다시 그림 */}
            <OrderStatusControl
              key={order.status}
              orderId={order.id}
              status={order.status}
              totalPrice={order.totalPrice}
            />
          </div>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-4">
        {/* 주문 정보 */}
        <section className={BOX}>
          <h2 className="border-b border-gray-300 pb-3 text-xl font-bold">
            주문 정보
          </h2>
          <dl className="mt-3">
            <InfoRow label="주문번호">#{order.id}</InfoRow>
            <InfoRow label="주문일시">
              {dayjs(order.orderedAt).tz(SEOUL).format("YYYY-MM-DD HH:mm:ss")}
            </InfoRow>
            <InfoRow label="결제 금액">
              {order.totalPrice.toLocaleString("ko-KR")}원
            </InfoRow>
            <InfoRow label="결제 상태">
              {order.status === "취소" ? "결제 취소" : "결제 완료"}
            </InfoRow>
          </dl>
        </section>

        {/* 주문자 · 배송 정보 */}
        <section className={BOX}>
          <div className="flex items-center justify-between border-b border-gray-300 pb-3">
            <h2 className="text-xl font-bold">주문자 · 배송 정보</h2>
            {order.isMember && (
              <Link
                href={`/admin/members/${order.memberId}`}
                className="text-sm text-gray-600 hover:underline"
              >
                회원 상세 보기 →
              </Link>
            )}
          </div>
          <dl className="mt-3">
            <InfoRow label="주문자">{memberText}</InfoRow>
            <InfoRow label="받는 분">{order.receiverName ?? "-"}</InfoRow>
            <InfoRow label="연락처">{order.receiverPhone ?? "-"}</InfoRow>
            <InfoRow label="주소">{order.address ?? "-"}</InfoRow>
          </dl>
        </section>
      </div>

      {/* 주문 내역 */}
      <section className={`mt-4 ${BOX}`}>
        <h2 className="text-xl font-bold">주문 내역</h2>
        <table className="mt-4 w-full text-base">
          <thead>
            <tr className="border-t border-gray-900 bg-[#EDEDED] text-left">
              <th className="px-5 py-3">메뉴</th>
              <th className="py-3">옵션</th>
              <th className="w-24 py-3 text-center">수량</th>
              <th className="w-40 px-5 py-3 text-right">소계</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-200">
                <td className="px-5 py-3.5">{item.menuName}</td>
                <td>
                  {item.options.length > 0
                    ? item.options
                        .map((option) => `${option.name} * ${option.count}`)
                        .join(", ")
                    : "옵션 없음"}
                </td>
                <td className="text-center">{item.quantity}개</td>
                <td className="px-5 text-right">
                  {item.subtotal.toLocaleString("ko-KR")}원
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-900 bg-[#EDEDED] text-xl font-bold">
              <td className="px-5 py-4" colSpan={2}>
                총 결제 금액
              </td>
              <td className="text-center">{order.totalQuantity}개</td>
              <td className="px-5 text-right text-[#8D262F]">
                {order.totalPrice.toLocaleString("ko-KR")}원
              </td>
            </tr>
          </tfoot>
        </table>
      </section>

      {/* 상태 변경 이력 (최신이 맨 위) */}
      <section className={`mt-4 ${BOX}`}>
        <h2 className="text-xl font-bold">상태 변경 이력</h2>
        <ul className="mt-5 text-base">
          {order.history.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-5 border-b border-gray-200 py-3.5"
            >
              <span
                className={`h-3 w-3 rounded-full ${DOT_COLORS[item.toStatus]}`}
              />
              <span className="w-32 text-gray-600">
                {formatTime(item.changedAt)}
              </span>
              <span>
                {item.fromStatus} → {item.toStatus}
              </span>
              <span className="ml-auto text-sm text-gray-500">
                처리자: {item.adminName}
              </span>
            </li>
          ))}
          {/* 맨 처음 : 주문이 들어온 기록 */}
          <li className="flex items-center gap-5 py-3.5">
            <span
              className={`h-3 w-3 rounded-full ${DOT_COLORS["결제완료"]}`}
            />
            <span className="w-32 text-gray-600">
              {formatTime(order.orderedAt)}
            </span>
            <span>주문 접수 · 결제 완료</span>
            <span className="ml-auto text-sm text-gray-500">
              처리자: 시스템
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
