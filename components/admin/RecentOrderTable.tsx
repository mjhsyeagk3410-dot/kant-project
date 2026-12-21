import type { RecentOrder } from "@/lib/api/admin-dummy";

// 주문 시각을 "26.12.31 13:01" 모양 글자로 바꾸기
function formatOrderedAt(date: Date) {
  const yy = String(date.getFullYear()).slice(2); // 2026 → "26"
  const mm = String(date.getMonth() + 1).padStart(2, "0"); // 12 → "12", 1 → "01"
  const dd = String(date.getDate()).padStart(2, "0"); // 31 → "31", 5 → "05"
  const hh = String(date.getHours()).padStart(2, "0"); // 13 → "13", 9 → "09"
  const mi = String(date.getMinutes()).padStart(2, "0"); // 1 → "01"
  return `${yy}.${mm}.${dd} ${hh}:${mi}`;
}

// orders : 최근 주문 배열 (최신이 맨 앞)
export default function RecentOrderTable({
  orders,
}: {
  orders: RecentOrder[];
}) {
  return (
    <table className="mt-3 w-full text-sm">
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
            <td>{order.status}</td>
            <td>{formatOrderedAt(order.orderedAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
