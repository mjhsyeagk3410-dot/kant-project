import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getMyOrders } from "@/lib/api/orders";
import dayjs, { SEOUL } from "@/lib/dayjs";

const cols =
  "grid grid-cols-[180px_120px_1fr_140px_120px] item-center gap-4 px-8 py-4";

export default function OrdersPage() {
  return (
    <main className="mx-auto w-full max-w-content py-10">
      <h1 className="text-3xl">주문/결제 내역</h1>
      <Suspense fallback={<p className="mt-8">불러오는 중...</p>}>
        <OrderTable />
      </Suspense>
    </main>
  );
}

async function OrderTable() {
  const session = await getSession();
  if (!session) redirect("/login");

  const orders = await getMyOrders(session.userId);
  if (orders.length === 0)
    return <p className="mt-8 text-2xl p-10">주문 내역이 없습니다.</p>;
  return (
    <section className="mt-8">
      <div className={`${cols} bg-gray-100 text-center text-sm font-bold`}>
        <span>결제 일시</span>
        <span>주문 번호</span>
        <span>주문 내역</span>
        <span>결제 금액</span>
        <span>결제 상태</span>
      </div>

      <ul>
        {orders.map((o) => (
          <li key={o.orderNo}>
            <Link
              href={`/orders/${o.orderNo}`}
              className={`${cols} text-center text-sm hover:bg-gray-50`}
            >
              <span>
                {dayjs(o.paidAt).tz(SEOUL).format("YYYY.MM.DD HH:mm")}
              </span>
              <span>{o.orderNo}</span>
              <span className="text-left">{o.orderName}</span>
              <span>{o.totalAmount.toLocaleString()}원</span>
              <span className={o.status === "취소" ? "text-red-600" : ""}>
                {o.status}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
