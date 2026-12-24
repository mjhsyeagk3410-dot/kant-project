import Link from "next/link";

export default function AdmunDeniedPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 py-20">
      <h1 className="text-3xl font-bold">접근이 제한되었습니다.</h1>
      <p className="text-gray-600">
        관리자 계정이 아니므로 관리자 페이지에 접근할 수 없습니다.
      </p>
      <Link href="/" className="btn mt-4 text-center text-white">
        홈으로 돌아가기
      </Link>
    </main>
  );
}
