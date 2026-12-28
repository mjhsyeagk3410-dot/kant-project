"use client";

import { useState } from "react";
import dayjs from "@/lib/dayjs";
import { MAX_RANGE_DAYS, countDays, toDotDate } from "@/lib/dashboardPeriod";
import type { DateRange } from "@/lib/types";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const BAND = "#F6E9EA"; // 시작일 ~ 종료일 사이의 연한 메인컬러 띠

type DateRangeCalendarProps = {
  initialFrom: string; // 처음 선택돼 있을 시작일 ("" 이면 없음)
  initialTo: string; // 처음 선택돼 있을 종료일 ("" 이면 없음)
  today: string; // 오늘 (서울 기준) : 오늘 이후는 고를 수 없음
  onApply: (range: DateRange) => void;
  onCancel: () => void;
};

// 기간 달력 : 시작일 → 종료일 순서로 누르고 [적용]
export default function DateRangeCalendar({
  initialFrom,
  initialTo,
  today,
  onApply,
  onCancel,
}: DateRangeCalendarProps) {
  const [start, setStart] = useState(initialFrom);
  const [end, setEnd] = useState(initialTo);
  const [hover, setHover] = useState(""); // 종료일을 고르는 중 마우스가 올라간 날짜
  // 보고 있는 달 (예 : "2026-12") : 선택된 기간의 종료일 또는 오늘이 있는 달
  const [month, setMonth] = useState((initialTo || today).slice(0, 7));

  // 종료일을 아직 안 골랐으면 마우스가 올라간 날짜까지 미리 보여줌
  const previewEnd = end || (start && hover >= start ? hover : "");

  const selectDate = (date: string) => {
    if (!start || end) {
      // 처음 누름 또는 다시 고르기 : 시작일부터
      setStart(date);
      setEnd("");
    } else if (date < start) {
      setStart(date); // 시작일보다 앞을 누르면 시작일을 바꿈
    } else {
      setEnd(date); // 같은 날을 누르면 하루짜리 기간
    }
  };

  // 달력 칸 : 1일 앞의 빈칸 + 그 달의 날짜들
  const first = dayjs(`${month}-01`);
  const cells: (string | null)[] = [
    ...Array<null>(first.day()).fill(null),
    ...Array.from({ length: first.daysInMonth() }, (_, index) =>
      first.date(index + 1).format("YYYY-MM-DD"),
    ),
  ];
  const isLastMonth = month >= today.slice(0, 7); // 다음 달은 아직 안 옴

  const days = start && end ? countDays({ from: start, to: end }) : 0;
  const isTooLong = days > MAX_RANGE_DAYS;

  return (
    <div
      role="dialog"
      aria-label="차트 기간 날짜 선택"
      className="w-[300px] rounded-lg border border-gray-300 bg-white p-4 shadow-lg"
    >
      {/* 달 이동 */}
      <div className="flex items-center justify-between">
        <MonthButton
          label="이전 달"
          onClick={() =>
            setMonth(first.subtract(1, "month").format("YYYY-MM"))
          }
          path="M15 6l-6 6 6 6"
        />
        <p className="text-base font-bold">{first.format("YYYY년 M월")}</p>
        <MonthButton
          label="다음 달"
          disabled={isLastMonth}
          onClick={() => setMonth(first.add(1, "month").format("YYYY-MM"))}
          path="M9 6l6 6-6 6"
        />
      </div>

      {/* 요일 */}
      <div className="mt-3 grid grid-cols-7 text-center text-xs text-gray-500">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="py-1">
            {weekday}
          </span>
        ))}
      </div>

      {/* 날짜 */}
      <div
        className="grid grid-cols-7 gap-y-1"
        onMouseLeave={() => setHover("")}
      >
        {cells.map((date, index) => {
          if (!date) return <span key={`blank-${index}`} />;

          const isFuture = date > today;
          const isStart = date === start;
          const isEnd = date === previewEnd;
          const hasRange = Boolean(start && previewEnd && start !== previewEnd);
          const isBetween = hasRange && date > start && date < previewEnd;

          // 띠 : 사이 날짜는 꽉 채우고, 시작일은 오른쪽 반, 종료일은 왼쪽 반
          let band = "";
          if (isBetween) band = BAND;
          else if (hasRange && isStart)
            band = `linear-gradient(to right, transparent 50%, ${BAND} 50%)`;
          else if (hasRange && isEnd)
            band = `linear-gradient(to right, ${BAND} 50%, transparent 50%)`;

          return (
            <div
              key={date}
              className="flex justify-center"
              style={band ? { background: band } : undefined}
            >
              <button
                type="button"
                disabled={isFuture}
                aria-pressed={isStart || isEnd}
                aria-label={dayjs(date).format("YYYY년 M월 D일")}
                onClick={() => selectDate(date)}
                onMouseEnter={() => setHover(date)}
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm ${
                  isStart || isEnd
                    ? "bg-[#8D262F] font-bold text-white"
                    : isFuture
                      ? "cursor-default text-gray-300"
                      : `cursor-pointer text-gray-800 hover:bg-gray-100 ${
                          date === today ? "border border-gray-400" : ""
                        }`
                }`}
              >
                {Number(date.slice(8))}
              </button>
            </div>
          );
        })}
      </div>

      {/* 고른 기간 */}
      <p
        className={`mt-3 text-center text-sm ${isTooLong ? "text-red-600" : "text-gray-600"}`}
        aria-live="polite"
      >
        {!start
          ? "시작일을 선택하세요"
          : !end
            ? `${toDotDate(start)} ~ 종료일을 선택하세요`
            : isTooLong
              ? `최대 ${MAX_RANGE_DAYS}일까지 선택할 수 있어요`
              : `${toDotDate(start)} ~ ${toDotDate(end)} · ${days}일`}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-10 cursor-pointer rounded-md border border-gray-300 text-sm"
        >
          취소
        </button>
        <button
          type="button"
          disabled={!start || !end || isTooLong}
          onClick={() => onApply({ from: start, to: end })}
          className="h-10 cursor-pointer rounded-md bg-[#8D262F] text-sm font-bold text-white disabled:cursor-default disabled:opacity-40"
        >
          적용
        </button>
      </div>
    </div>
  );
}

// 이전 달 · 다음 달 버튼
function MonthButton({
  label,
  path,
  disabled = false,
  onClick,
}: {
  label: string;
  path: string; // 화살표 모양
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-gray-700 hover:bg-gray-100 disabled:cursor-default disabled:text-gray-300 disabled:hover:bg-transparent"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d={path} />
      </svg>
    </button>
  );
}
