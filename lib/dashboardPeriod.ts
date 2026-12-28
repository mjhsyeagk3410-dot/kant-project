// 대시보드 차트 기간 : 주소창 값 → 조회할 날짜 범위와 화면 글자
// 예) /admin?range=30            → 최근 30일
//     /admin?from=2026-12-01&to=2026-12-10 → 특정 10일

import dayjs, { SEOUL } from "@/lib/dayjs";
import { getDateParam, getParam, type SearchParams } from "@/lib/adminList";
import type { DateRange } from "@/lib/types";

// 날짜 선택으로 고를 수 있는 가장 긴 기간
export const MAX_RANGE_DAYS = 365;

export type DashboardPeriod = {
  type: "7" | "30" | "custom"; // 어떤 버튼이 선택됐는지
  range: DateRange; // 조회할 날짜 (서울 기준)
  days: number; // 기간 일수
  label: string; // 짧은 글자 (예 : "최근 7일", "특정 10일")
  description: string; // 차트 아래 설명 (예 : "특정 10일 (2026.12.01 ~ 2026.12.10)")
};

// 오늘 날짜 (서울 기준, 예 : "2026-12-28")
export function getToday(): string {
  return dayjs().tz(SEOUL).format("YYYY-MM-DD");
}

// 오늘을 포함한 최근 days 일
export function getRecentRange(days: number): DateRange {
  const today = dayjs().tz(SEOUL);
  return {
    from: today.subtract(days - 1, "day").format("YYYY-MM-DD"),
    to: today.format("YYYY-MM-DD"),
  };
}

// 기간 일수 (양 끝 날짜 포함, 예 : 12/1 ~ 12/10 → 10)
export function countDays({ from, to }: DateRange): number {
  return dayjs.utc(to).diff(dayjs.utc(from), "day") + 1;
}

// "2026-12-01" → "2026.12.01"
export const toDotDate = (date: string) => date.replaceAll("-", ".");

export function getDashboardPeriod(params: SearchParams): DashboardPeriod {
  const from = getDateParam(params, "from");
  const to = getDateParam(params, "to");

  // 날짜 선택 : 시작일 ≤ 종료일 ≤ 오늘, 최대 365일일 때만 사용
  if (from && to && from <= to && to <= getToday()) {
    const range = { from, to };
    const days = countDays(range);
    if (days <= MAX_RANGE_DAYS) {
      const label = `특정 ${days}일`;
      return {
        type: "custom",
        range,
        days,
        label,
        description: `${label} (${toDotDate(from)} ~ ${toDotDate(to)})`,
      };
    }
  }

  // 그 외 : 최근 7일 (기본) 또는 최근 30일
  const days = getParam(params, "range") === "30" ? 30 : 7;
  const label = `최근 ${days}일`;
  return {
    type: days === 30 ? "30" : "7",
    range: getRecentRange(days),
    days,
    label,
    description: label,
  };
}
