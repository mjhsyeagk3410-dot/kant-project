import Link from "next/link";
import ShopHeader from "@/components/layout/ShopHeader";

export default function NotFoundPage() {
  return (
    <>
      <ShopHeader />
      <main className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-6 py-20 text-center">
        <p className="text-6xl font-bold text-[#922731]">404</p>
        <h1 className="text-2xl font-bold">페이지를 찾을 수 없어요</h1>
        <p className="text-gray-600">주소가 잘못되었거나 삭제된 페이지예요.</p>
        <Link href="/" className="btn mt-4 text-center text-white">
          홈으로 가기
        </Link>
      </main>
    </>
  );
}