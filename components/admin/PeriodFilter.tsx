"use client"; // 날짜 선택 달력을 열고 닫아야 해서 필요

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import DateRangeCalendar from "@/components/admin/DateRangeCalendar";
import type { DashboardPeriod } from "@/lib/dashboardPeriod";
import type { DateRange } from "@/lib/types";

// 기간 버튼 목록
const PERIODS = [
  { label: "최근 7일", type: "7" },
  { label: "최근 30일", type: "30" },
] as const;

// 버튼 3개 모두 같은 높이·너비
const BUTTON = "flex h-9 w-28 items-center justify-center gap-1.5 text-base";
const SELECTED = "bg-[#8D262F] font-bold text-white"; // 선택됨 : 메인컬러
const NORMAL = "bg-white text-gray-700"; // 선택 안 됨 : 기본컬러

type PeriodFilterProps = {
  type: DashboardPeriod["type"]; // 지금 선택된 기간
  from: string; // 날짜 선택 시작일 (날짜 선택이 아니면 "")
  to: string; // 날짜 선택 종료일 (날짜 선택이 아니면 "")
  today: string; // 오늘 (서울 기준)
};

export default function PeriodFilter({
  type,
  from,
  to,
  today,
}: PeriodFilterProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false); // 달력이 열려 있는지
  const [isPending, startTransition] = useTransition(); // 새 기간을 불러오는 중인지
  const boxRef = useRef<HTMLDivElement>(null);

  // 달력 바깥을 누르거나 ESC 를 누르면 닫힘
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const apply = ({ from, to }: DateRange) => {
    setOpen(false);
    startTransition(() => {
      router.push(`/admin?from=${from}&to=${to}`, { scroll: false });
    });
  };

  // 달력을 열었거나 고른 기간을 불러오는 중이면 [날짜 선택] 버튼을 선택된 색으로
  const selected = open || isPending ? "custom" : type;

  return (
    <div className="flex items-center gap-3">
      {/* 설명 14 */}
      <span className="text-sm text-gray-500">차트 기간</span>

      <div ref={boxRef} className="relative">
        <div className="flex divide-x divide-gray-300 overflow-hidden rounded-md border border-gray-300">
          {PERIODS.map((period) => (
            <Link
              key={period.type}
              href={`/admin?range=${period.type}`}
              onClick={() => setOpen(false)}
              className={`${BUTTON} ${period.type === selected ? SELECTED : NORMAL}`}
            >
              {period.label}
            </Link>
          ))}

          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className={`${BUTTON} cursor-pointer ${selected === "custom" ? SELECTED : NORMAL}`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            날짜 선택
          </button>
        </div>

        {/* 달력 : 버튼 아래 오른쪽에 맞춰서 뜸 */}
        {open && (
          <div className="absolute top-full right-0 z-20 mt-2">
            <DateRangeCalendar
              initialFrom={from}
              initialTo={to}
              today={today}
              onApply={apply}
              onCancel={() => setOpen(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
