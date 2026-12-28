import dayjs, { SEOUL } from "@/lib/dayjs";
import OrderStatusText from "@/components/admin/OrderStatusText";
import type { RecentOrder } from "@/lib/types";

// orders : 최근 주문 배열 (최신이 맨 앞)
export default function RecentOrderTable({
  orders,
}: {
  orders: RecentOrder[];
}) {
  return (
    <table className="mt-3 w-full text-base">
      {/* 제목 줄 */}
      <thead>
        <tr className="bg-gray-100 text-gray-600">
          <th className="py-2 font-medium">주문번호</th>
          <th className="py-2 font-medium">회원</th>
          <th className="py-2 text-left font-medium">주문 메뉴</th>
          <th className="py-2 text-right font-medium">금액</th>
          <th className="py-2 font-medium">상태</th>
          <th className="py-2 font-medium">주문 시각</th>
        </tr>
      </thead>

      {/* 주문 한 건 = 한 줄 */}
      <tbody>
        {orders.map((order) => (
          <tr key={order.id} className="border-b border-gray-200 text-center">
            <td className="py-2.5">#{order.id}</td>
            <td>{order.memberName}</td>
            <td className="text-left">{order.summary}</td>
            <td className="text-right">
              {order.totalPrice.toLocaleString("ko-KR")}원
            </td>
            <td>
              <OrderStatusText status={order.status} />
            </td>
            <td>{dayjs(order.orderedAt).tz(SEOUL).format("YY.MM.DD HH:mm")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
