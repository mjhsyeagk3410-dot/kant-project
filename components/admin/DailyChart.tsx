"use client"; // recharts 는 브라우저에서 그려서 꼭 필요

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import EmptyState from "@/components/admin/EmptyState";
import ViewSwitch from "@/components/admin/ViewSwitch";
import { getRankColors } from "@/components/admin/rankColors";
// 타입만 가져오기 (5-1 에서 만든 하루치 데이터 모양)
import type { DailyStat } from "@/lib/types";

const ORDER_COLOR = "#8D262F"; // 주문 수 (막대 1위 색)
const SALES_COLOR = "#1F5F99"; // 매출 (선)
const HOVER_COLOR = "#F3F4F6"; // 마우스를 올린 날짜의 배경

// 숫자 → 화면에 보여줄 글자
const toWon = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const toManwon = (value: number) => `${value / 10000}만`;

// 매출 눈금 : 최고 매출 점 위에 "최고 ○○원" 글자가 들어갈 여유(20% 이상)를 두고
// 보기 좋은 숫자(6만, 12만, 18만 …)로 4칸 나눔
// (기본 눈금은 최고 매출에 딱 맞춰 끝나서 점이 맨 위에 붙고 글자가 잘림)
const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
function getSalesAxis(max: number) {
  if (max <= 0) return {}; // 매출이 없으면 recharts 기본 눈금 사용
  const roughStep = (max * 1.2) / 4;
  const unit = 10 ** Math.floor(Math.log10(roughStep));
  const step = NICE_STEPS.find((n) => n * unit >= roughStep)! * unit;
  const ticks = [0, step, step * 2, step * 3, step * 4];
  return { ticks, domain: [0, step * 4] as [number, number] };
}

// 마우스를 올렸을 때 나오는 상자 글자 : [값, 이름]
const formatTooltip = (value: unknown, name: unknown): [string, string] =>
  name === "sales"
    ? [toWon(Number(value)), "매출"]
    : [`${Number(value)}건`, "주문 수"];

// 차트 위에 보여줄 기간 합계 (예 : 최근 7일 총 주문 수  34건)
function PeriodTotal({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between rounded-md bg-gray-50 px-4 py-3">
      <span className="text-sm text-gray-600">{label}</span>
      <span className="text-xl font-bold">{value}</span>
    </div>
  );
}

// 매출 선의 점 : 최고 매출인 날만 크게 그리고 금액을 적음
type SalesDotProps = {
  cx?: number; // 점의 가로 위치
  cy?: number; // 점의 세로 위치
  index?: number; // 몇 번째 날짜인지
  payload?: DailyStat; // 그 날짜의 데이터
  max: number; // 최고 매출
  lastIndex: number; // 마지막 날짜의 번호
};

function SalesDot({ cx, cy, index, payload, max, lastIndex }: SalesDotProps) {
  if (cx == null || cy == null || !payload) return null;

  // 최고 매출이 아닌 날 : 작은 흰 점
  if (max === 0 || payload.sales !== max) {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={3}
        fill="#fff"
        stroke={SALES_COLOR}
        strokeWidth={2}
      />
    );
  }

  // 양 끝 날짜는 글자가 잘리지 않게 안쪽으로 정렬
  const textAnchor =
    index === 0 ? "start" : index === lastIndex ? "end" : "middle";

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={6}
        fill={SALES_COLOR}
        stroke="#fff"
        strokeWidth={2}
      />
      {/* paintOrder : 글자 뒤에 흰 테두리를 먼저 그려서 막대 위에서도 읽히게 */}
      <text
        x={cx}
        y={cy - 12}
        textAnchor={textAnchor}
        fontSize={12}
        fontWeight={700}
        fill={SALES_COLOR}
        stroke="#fff"
        strokeWidth={4}
        paintOrder="stroke"
      >
        최고 {toWon(payload.sales)}
      </text>
    </g>
  );
}

type DailyChartProps = {
  data: DailyStat[]; // 일별 데이터 배열 (기간 일수만큼)
  label: string; // 기간 이름 (예 : "최근 7일", "특정 10일")
  description: string; // 제목 아래 설명 (예 : "특정 10일 (2026.12.01 ~ 2026.12.10)")
  showMonthButton: boolean; // 데이터가 없을 때 "최근 30일 보기" 버튼을 보여줄지
};

export default function DailyChart({
  data,
  label,
  description,
  showMonthButton,
}: DailyChartProps) {
  // 합치기 상태인지 (기본값 false = 나누기)
  const [merged, setMerged] = useState(false);

  // 기간 전체 합계 (하루치를 모두 더한 값)
  const totalOrders = data.reduce((sum, day) => sum + day.orders, 0);
  const totalSales = data.reduce((sum, day) => sum + day.sales, 0);

  // 막대마다 칠할 색 (1·2·3위 빨강 계열, 나머지 회색)
  const barColors = getRankColors(data.map((day) => day.orders));
  const barCells = data.map((day, index) => (
    <Cell key={day.date} fill={barColors[index]} />
  ));

  // 매출 선의 점
  const maxSales = Math.max(...data.map((day) => day.sales));
  const salesDot = <SalesDot max={maxSales} lastIndex={data.length - 1} />;

  // 매출 눈금 (최고 매출 글자가 잘리지 않게 위쪽 여유 포함)
  const salesAxis = getSalesAxis(maxSales);

  // 나눠진 차트 2개 : 합치면 가운데로 모이면서 사라짐
  const splitClass = merged
    ? "pointer-events-none opacity-0 [transition:translate_550ms_ease-in-out,opacity_200ms_500ms]"
    : "opacity-100 [transition:translate_550ms_ease-in-out_250ms,opacity_200ms_200ms]";

  // 합친 차트 1개 : 가운데에서 양옆으로 펼쳐지면서 나타남
  const mergedClass = merged
    ? "scale-x-100 opacity-100 [transition:scale_450ms_ease-out_600ms,opacity_200ms_500ms]"
    : "pointer-events-none scale-x-50 opacity-0 [transition:scale_300ms_ease-in,opacity_200ms]";

  return (
    <>
      {/* 제목 + 나누기·합치기 스위치 */}
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold">일별 주문 수·매출 추이</h2>
        {totalOrders > 0 && (
          <ViewSwitch merged={merged} onChange={setMerged} />
        )}
      </div>
      <p className="mt-1 text-sm text-gray-500">{description}</p>

      {totalOrders === 0 ? (
        <EmptyState
          title="선택한 기간에 주문 데이터가 없어요"
          description={
            showMonthButton
              ? "기간을 바꾸거나, 주문이 들어오면 여기에 차트가 표시됩니다."
              : "주문이 들어오면 여기에 차트가 표시됩니다."
          }
          showMonthButton={showMonthButton}
        />
      ) : (
        <>
          {/* 기간 합계 */}
          <div className="mt-3 grid grid-cols-2 gap-6">
            <PeriodTotal
              label={`${label} 총 주문 수`}
              value={`${totalOrders.toLocaleString("ko-KR")}건`}
            />
            <PeriodTotal
              label={`${label} 총 매출`}
              value={toWon(totalSales)}
            />
          </div>

          {/* 나눈 차트와 합친 차트를 같은 자리에 겹쳐 놓는 상자 */}
          <div className="relative mt-4 overflow-hidden">
            {/* 나누기 */}
            <div className="grid grid-cols-2 gap-6" aria-hidden={merged}>
              {/* 왼쪽 : 일별 주문 수 (막대) */}
              <div
                className={`${splitClass} ${merged ? "translate-x-[calc(50%+12px)]" : ""}`}
              >
                <p className="mb-1 text-sm text-gray-500">주문 수 (건)</p>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="date" fontSize={11} />
                      <YAxis fontSize={11} width={32} />
                      <Tooltip
                        formatter={formatTooltip}
                        cursor={{ fill: HOVER_COLOR }}
                      />
                      <Bar
                        dataKey="orders"
                        fill={ORDER_COLOR}
                        radius={[4, 4, 0, 0]}
                      >
                        {barCells}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 오른쪽 : 일별 매출 (선) */}
              <div
                className={`${splitClass} ${merged ? "-translate-x-[calc(50%+12px)]" : ""}`}
              >
                <p className="mb-1 text-sm text-gray-500">매출 (원)</p>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 20, right: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="date" fontSize={11} />
                      <YAxis
                        fontSize={11}
                        width={40}
                        tickFormatter={toManwon}
                        {...salesAxis}
                      />
                      <Tooltip formatter={formatTooltip} />
                      <Line
                        dataKey="sales"
                        stroke={SALES_COLOR}
                        strokeWidth={2}
                        dot={salesDot}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* 합치기 */}
            <div
              className={`absolute inset-0 ${mergedClass}`}
              aria-hidden={!merged}
            >
              {/* 왼쪽 눈금 = 주문 수, 오른쪽 눈금 = 매출 */}
              <div className="mb-1 flex justify-between text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#8D262F]" />
                  주문 수 (건)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-[#1F5F99]" />
                  매출 (원)
                </span>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data} margin={{ top: 20 }}>
                    <CartesianGrid
                      yAxisId="orders"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="date" fontSize={11} />
                    <YAxis yAxisId="orders" fontSize={11} width={32} />
                    <YAxis
                      yAxisId="sales"
                      orientation="right"
                      fontSize={11}
                      width={40}
                      tickFormatter={toManwon}
                      {...salesAxis}
                    />
                    <Tooltip formatter={formatTooltip} />
                    <Bar
                      yAxisId="orders"
                      dataKey="orders"
                      fill={ORDER_COLOR}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={64}
                    >
                      {barCells}
                    </Bar>
                    {/* 파란 선 뒤에 까는 흰 선 : 막대 위에서도 선이 또렷하게 */}
                    <Line
                      yAxisId="sales"
                      dataKey="sales"
                      stroke="#fff"
                      strokeWidth={6}
                      dot={false}
                      activeDot={false}
                      tooltipType="none"
                    />
                    <Line
                      yAxisId="sales"
                      dataKey="sales"
                      stroke={SALES_COLOR}
                      strokeWidth={2.5}
                      dot={salesDot}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
