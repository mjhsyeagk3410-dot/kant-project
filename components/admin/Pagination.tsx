import Link from "next/link";
import { makeHref, type SearchParams } from "@/lib/adminList";

type PaginationProps = {
  path: string; // 목록 주소 (예 : "/admin/orders")
  params: SearchParams; // 지금 주소창 값 (필터를 그대로 유지하려고 받음)
  page: number; // 지금 페이지
  totalPages: number; // 전체 페이지 수
  pageKey?: string; // 주소창에서 페이지 번호의 이름
};

const BUTTON = "flex h-9 w-9 items-center justify-center rounded-md border";

// 페이지 번호 : 지금 페이지 주변 5개만 보여줌
export default function Pagination({
  path,
  params,
  page,
  totalPages,
  pageKey = "page",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  // 첫 번호 : 지금 페이지가 가운데 오게, 양 끝에서는 벗어나지 않게
  const first = Math.max(1, Math.min(page - 2, totalPages - 4));
  const last = Math.min(totalPages, first + 4);
  const numbers = Array.from({ length: last - first + 1 }, (_, i) => first + i);

  // 화살표 : 첫·마지막 페이지에서는 누를 수 없음
  const arrow = (label: string, name: string, to: number) =>
    to < 1 || to > totalPages ? (
      <span className={`${BUTTON} border-gray-200 text-gray-300`}>{label}</span>
    ) : (
      <Link
        href={makeHref(path, params, { [pageKey]: String(to) })}
        aria-label={name}
        className={`${BUTTON} border-gray-300`}
      >
        {label}
      </Link>
    );

  return (
    <nav aria-label="페이지" className="mt-8 flex justify-center gap-2 text-sm">
      {arrow("‹", "이전 페이지", page - 1)}
      {numbers.map((number) => (
        <Link
          key={number}
          href={makeHref(path, params, { [pageKey]: String(number) })}
          aria-current={number === page ? "page" : undefined}
          className={
            number === page
              ? `${BUTTON} border-[#8D262F] bg-[#8D262F] font-bold text-white`
              : `${BUTTON} border-gray-300 text-gray-700`
          }
        >
          {number}
        </Link>
      ))}
      {arrow("›", "다음 페이지", page + 1)}
    </nav>
  );
}
