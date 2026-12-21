"use client"; // recharts 는 브라우저에서 그려서 꼭 필요

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
// 타입만 가져오기 (5-1 에서 만든 하루치 데이터 모양)
import type { DailyStat } from "@/lib/api/admin-dummy";

// 차트 색 : 회색 (Tailwind 의 gray-600 과 같은 색)
const CHART_COLOR = "#4b5563";

// data : 일별 데이터 배열 (7개 또는 30개)
export default function DailyCharts({ data }: { data: DailyStat[] }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-6">
      {/* 왼쪽 : 일별 주문 수 (막대) */}
      <div>
        <p className="mb-1 text-xs text-gray-500">주문 수 (건)</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" fontSize={11} />
              <YAxis fontSize={11} width={32} />
              <Tooltip formatter={(value) => [`${value}건`, "주문 수"]} />
              <Bar dataKey="orders" fill={CHART_COLOR} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 오른쪽 : 일별 매출 (선) */}
      <div>
        <p className="mb-1 text-xs text-gray-500">매출 (원)</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" fontSize={11} />
              <YAxis
                fontSize={11}
                width={40}
                tickFormatter={(value) => `${value / 10000}만`}
              />
              <Tooltip
                formatter={(value) => [
                  `${Number(value).toLocaleString("ko-KR")}원`,
                  "매출",
                ]}
              />
              <Line
                dataKey="sales"
                stroke={CHART_COLOR}
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
