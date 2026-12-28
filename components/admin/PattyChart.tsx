"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { PattyStat } from "@/lib/types";

// 패티별 색 (패티 이름 → 색)
const PATTY_COLORS: Record<string, string> = {
  소고기: "#8B4422", // 갈색 (소 배지)
  닭고기: "#FFC033", // 노랑 (닭 배지)
  쉬림프: "#FF766B", // 연어색 (새우 배지)
  콩고기: "#A9C43C", // 연두 (콩 배지)
};

export default function PattyChart({ data }: { data: PattyStat[] }) {
  // 전체 패티 판매 수 = count 를 전부 더한 값 (기본 패티 + 추가 패티)
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <div>
      {/* 도넛 + 가운데 글자를 겹쳐 놓는 상자 */}
      <div className="relative mx-auto h-36 w-36">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count" // 조각 크기 = count
              nameKey="patty" // 조각 이름 = patty
              innerRadius={40} // 안쪽 구멍 반지름 → 도넛 모양
              outerRadius={64} // 바깥 반지름
              startAngle={90} // 12시 방향에서 시작해서
              endAngle={-270} // 시계 방향으로 한 바퀴
              stroke="#fff" // 조각 사이 흰 틈
              strokeWidth={2}
            >
              {/* 조각 하나하나에 패티 색 칠하기 */}
              {data.map((item) => (
                <Cell key={item.patty} fill={PATTY_COLORS[item.patty]} />
              ))}
            </Pie>
            {/* zIndex : 설명 상자를 가운데 글자보다 앞에 표시 */}
            <Tooltip
              formatter={(value, name) => [`${value}개`, name]}
              wrapperStyle={{ zIndex: 10 }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* 도넛 가운데 글자 (차트 위에 겹침) */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold">{total}개</span>
          <span className="text-xs text-gray-500">패티 판매</span>
        </div>
      </div>

      {/* 범례 : 색 / 이름 / 비율 / 개수 */}
      <ul className="mt-4 space-y-2 text-base">
        {data.map((item) => (
          <li key={item.patty} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: PATTY_COLORS[item.patty] }}
            />
            <span>{item.patty}</span>
            <span className="ml-auto font-bold">
              {Math.round((item.count / total) * 100)}%
            </span>
            <span className="w-12 text-right text-xs text-gray-500">
              {item.count}개
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
