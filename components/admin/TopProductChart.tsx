"use client";

import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ItemStat } from "@/lib/api/admin-dummy";

const CHART_COLOR = "#4b5563";

// data : 많이 팔린 순서로 정렬된 상품 5개
export default function TopProductChart({ data }: { data: ItemStat[] }) {
  return (
    <div className="mt-3 h-56">
      <ResponsiveContainer width="100%" height="100%">
        {/* layout="vertical" : 항목을 위에서 아래로 쌓고 막대는 가로로 뻗게 */}
        <BarChart data={data} layout="vertical" margin={{ right: 32 }}>
          {/* 가로축 = 숫자 (막대 길이 계산용, 화면에서는 숨김) */}
          <XAxis type="number" hide />
          {/* 세로축 = 상품 이름 */}
          <YAxis
            type="category"
            dataKey="name"
            width={96}
            fontSize={10}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip formatter={(value) => [`${value}개`, "판매 수"]} />
          <Bar
            dataKey="count"
            fill={CHART_COLOR}
            radius={[0, 4, 4, 0]}
            maxBarSize={16}
          >
            {/* 막대 오른쪽 끝에 "58개" 처럼 표시 */}
            <LabelList
              dataKey="count"
              position="right"
              fontSize={11}
              formatter={(value) => `${value}개`}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
