"use client";

import Link from "next/link";
import "./globals.css";
import { Noto_Sans_KR } from "next/font/google";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  variable: "--font-noto-sans-kr",
});

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  console.error(error);

  return (
    <html lang="ko" className={notoSansKr.variable}>
      <body className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white text-center text-neutral-900">
        <title>오류 | BURGER LAB</title>
        <h1 className="text-3xl font-bold">서비스에 문제가 발생했어요</h1>
        <p className="text-gray-600">잠시 후 다시 시도해 주세요.</p>
        <button onClick={() => retry()} className="btn mt-4 text-white">
          다시 시도
        </button>
        <Link
          href="/"
          className="text-sm  text-gray-600 hover:underline"
        ></Link>
      </body>
    </html>
  );
}
