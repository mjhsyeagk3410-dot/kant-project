import Link from "next/link";

// 없는 회원·주문·상품 번호로 들어왔을 때
export default function AdminNotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-2xl font-bold">찾을 수 없어요</h1>
      <p className="mt-3 text-base text-gray-600">
        주소가 잘못되었거나 이미 삭제된 정보예요.
      </p>
      <Link
        href="/admin"
        className="mt-8 inline-flex h-11 items-center rounded-lg border border-gray-900 px-6 text-sm"
      >
        대시보드로 가기
      </Link>
    </div>
  );
}
