import ClearCart from "./ClearCart";
import Link from "next/link";
import { Suspense } from "react";

async function OrderNumber({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;

  if (!orderId) return null;

  return <p>주문번호 {orderId} </p>;
}

export default function PaymentCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-content py-10">
      <ClearCart />
      <h1 className="text-3xl">결제하기</h1>
      <section className="flex flex-col items-center py-32">
        <p className="text-2xl">결제가 완료되었습니다. </p>

        <Suspense fallback={null}>
          <OrderNumber searchParams={searchParams} />
        </Suspense>

        <div className="mt-24 flex gap-40">
          <Link
            href="/"
            className="border border-gray-500 py-5 w-80 rounded-lg text-center"
          >
            홈으로 이동
          </Link>
          <Link
            href="/orders"
            className="border border-gray-500 py-5 w-80 rounded-lg text-center bg-[#922731] text-white"
          >
            결제 내역
          </Link>
        </div>
      </section>
    </main>
  );
}
