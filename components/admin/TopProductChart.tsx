"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getRankColors } from "@/components/admin/rankColors";
import type { ItemStat } from "@/lib/types";

const CHART_COLOR = "#8D262F";

// data : 많이 팔린 순서로 정렬된 상품 5개
export default function TopProductChart({ data }: { data: ItemStat[] }) {
  // 막대마다 칠할 색 (1·2·3위 빨강 계열, 나머지 회색)
  const barColors = getRankColors(data.map((item) => item.count));

  // 이름 칸 너비 : 가장 긴 단어가 들어갈 만큼 (글자 하나 = 약 10px)
  // 이름이 짧으면 칸이 좁아져서 막대도 왼쪽으로 당겨짐
  const words = data.flatMap((item) => item.name.split(" "));
  const longestWord = Math.max(...words.map((word) => word.length));
  const nameWidth = longestWord * 10 + 16;

  return (
    <div className="mt-3 h-56">
      <ResponsiveContainer width="100%" height="100%">
        {/* layout="vertical" : 항목을 위에서 아래로 쌓고 막대는 가로로 뻗게 */}
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 32 }}>
          {/* 가로축 = 숫자 (막대 길이 계산용, 화면에서는 숨김) */}
          <XAxis type="number" hide />
          {/* 세로축 = 상품 이름 */}
          <YAxis
            type="category"
            dataKey="name"
            width={nameWidth}
            tickLine={false}
            axisLine={false}
            // 이름을 왼쪽 정렬 (dx : 왼쪽으로 옮길 거리, 왼쪽 여백 8px 남김)
            tick={{
              textAnchor: "start",
              dx: 16 - nameWidth,
              width: nameWidth - 16,
              style: { fontSize: "10px" },
            }}
          />
          <Tooltip
            formatter={(value) => [`${value}개`, "판매 수"]}
            cursor={{ fill: "#F3F4F6" }}
          />
          <Bar
            dataKey="count"
            fill={CHART_COLOR}
            radius={[0, 4, 4, 0]}
            maxBarSize={16}
          >
            {data.map((item, index) => (
              <Cell key={item.name} fill={barColors[index]} />
            ))}
            {/* 막대 오른쪽 끝에 "58개" 처럼 표시 */}
            <LabelList
              dataKey="count"
              position="right"
              fontSize={11}
              fill="#555"
              formatter={(value) => `${value}개`}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
