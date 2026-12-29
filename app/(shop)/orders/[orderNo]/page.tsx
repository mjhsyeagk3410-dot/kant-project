import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getMyOrderDetail, type OrderLine } from "@/lib/api/orders";
import dayjs, { SEOUL } from "@/lib/dayjs";

const row = "grid grid-cols-[200px-1fr] items-center gap-4 border-b px-8 py-4";
const cols =
  "grid grid-cols-[1fr_1.5fr_100px_140px] item-center gap-4 px-8 py-4";

export default function OrderDetailPage({
  params,
}: PageProps<"/orders/[orderNo]">) {
  return (
    <main className="mx-auto w-full max-w-content py-10">
      <h1 className="text-3xl">주문 상세</h1>
      <Suspense fallback={<p className="mt-8">불러오는 중...</p>}>
        <OrderDetail params={params} />
      </Suspense>
    </main>
  );
}

async function OrderDetail({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;
  if (!/^\d+$/.test(orderNo)) notFound();

  const session = await getSession();
  if (!session) redirect("/login");

  const order = await getMyOrderDetail(session.userId, orderNo);
  if (!order) notFound();

  const items = new Map<number, OrderLine[]>();
  for (const line of order.lines) {
    items.set(line.itemNo, [...(items.get(line.itemNo) ?? []), line]);
  }

  return (
    <div className="mt-8 flex flex-col gap-12">
      {/* 주문 정보 */}
      <section>
        <div className="bg-gray-100 px-8 py-4">
          <h2 className="font-bold text-black">주문 정보</h2>
        </div>
        <div className={row}>
          <span className="font-bold">주문 번호</span>
          <span>{order.orderNo}</span>
        </div>
        <div className={row}>
          <span className="font-bold">결제 일시</span>
          <span>
            {dayjs(order.paidAt).tz(SEOUL).format("YYYY.MM.DD HH:mm")}
          </span>
        </div>
        <div className={row}>
          <span className="font-bold">결제 상태</span>
          <span className={order.status === "취소" ? "text-red-600" : ""}>
            {order.status}
          </span>
        </div>
      </section>

      {/* 주문 상품 */}
      <section>
        <div className="bg-gray-100 px-8 py-4">
          <h2 className="font-bold text-black">주문 상품</h2>
        </div>
        <div className={`${cols} border-b text-center text-sm font-bold`}>
          <span className="text-left">상품</span>
          <span className="text-left">옵션</span>
          <span>수량</span>
          <span>금액</span>
        </div>
        <ul>
          {[...items].map(([itemNo, lines]) => {
            const menu = lines.find((l) => l.rowType === "메뉴");
            const options = lines.filter((l) => l.rowType === "옵션");
            const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
            return (
              <li
                key={itemNo}
                className={`${cols} border-b text-center text-sm`}
              >
                <span className="text-left">{menu?.name}</span>
                <ul className="space-y-1 text-left">
                  {options.map((o) => (
                    <li key={`${o.menuType}-${o.name}`}>
                      {o.name}
                      {o.price > 0 && `(+${o.price.toLocaleString()}원)`}
                    </li>
                  ))}
                </ul>
                <span>{menu?.quantity}</span>
                <span>{subtotal.toLocaleString()}원</span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="flex items-center justify-between">
        <Link
          href="/orders"
          className="rounded-lg border border-gray-800 w-72 py-4 text-center"
        >
          목록으로
        </Link>
        <div className="flex items-center gap-12">
          <span className="text-2xl">총 결제 금액</span>
          <strong className="text-2xl font-bold">
            {order.totalAmount.toLocaleString()}원
          </strong>
        </div>
      </div>
    </div>
  );
}
