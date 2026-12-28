"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digist =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digist?: string }).digist)
      : null;

  return (
    <main className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-6 py-20 text-center">
      <h1 className="text-3xl font-bold">문제가 발생했어요.</h1>
      <p className="text-gray-600">
        일시적인 오류일 수 있어요, 잠시 후 다시 시도해주세요.
      </p>
      {digist && <p className="text-xs text-gray-400">오류 코드 : {digist}</p>}

      <div>
        <button onClick={() => retry()} className="btn text-white">
          다시 시도
        </button>
        <Link href="/" className="text-sm text-gray-600 hover:underline">
          홈으로 가기
        </Link>
      </div>
    </main>
  );
}
