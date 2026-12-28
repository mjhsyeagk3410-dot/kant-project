"use client";

import { useOptimistic, useTransition } from "react";
import { changeSaleStatus } from "@/app/admin/(console)/products/actions";
import { useToast } from "@/components/admin/Toast";
import { SALE_STATUSES } from "@/constants/admin";
import { addRo } from "@/lib/josa";

// 판매 상태 드롭다운 : 고르면 바로 저장
export default function SaleStatusSelect({
  menuId,
  name,
  status,
}: {
  menuId: number;
  name: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();
  // 저장이 끝나기 전에도 고른 값을 먼저 보여줌 (실패하면 원래 값으로 돌아감)
  const [shown, setShown] = useOptimistic(status);
  const showToast = useToast();

  // DB 값 → 화면 글자·색 (예 : sold_out → 품절, 빨강)
  const find = (value: string) =>
    SALE_STATUSES.find((item) => item.value === value);

  const change = (next: string) =>
    startTransition(async () => {
      setShown(next);
      const result = await changeSaleStatus(menuId, next);
      if (result.ok) {
        showToast(
          `'${name}' 판매 상태가 ${addRo(find(next)?.label ?? "")} 변경되었어요`,
        );
      } else showToast(result.error, "error");
    });

  return (
    <select
      aria-label={`${name} 판매 상태`}
      value={shown}
      disabled={pending}
      onChange={(event) => change(event.target.value)}
      className={`h-9 cursor-pointer rounded-md border border-gray-300 bg-white px-2 text-base ${find(shown)?.color ?? ""}`}
    >
      {SALE_STATUSES.map((option) => (
        <option
          key={option.value}
          value={option.value}
          className="text-gray-900"
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}
