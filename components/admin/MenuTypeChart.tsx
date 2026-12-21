"use client";

import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import type { ItemStat, MenuTypeStats } from "@/lib/api/admin-dummy";

// 인기 상품과 같은 회색
const CHART_COLOR = "#4b5563";

// 작은 세로 막대 차트 하나 (이 파일 안에서만 쓰는 컴포넌트라 export 안 함)
function MiniBarChart({ title, items }: { title: string; items: ItemStat[] }) {
  return (
    <div>
      <p className="mb-1 text-xs text-gray-500">{title}</p>
      <div className="h-32">
        <ResponsiveContainer width="100%" height="100%">
          {/* margin top : 막대 위 숫자가 잘리지 않게 위쪽 여유 */}
          <BarChart data={items} margin={{ top: 16 }}>
            {/* interval={0} : 메뉴 이름을 건너뛰지 않고 전부 표시 */}
            <XAxis dataKey="name" fontSize={10} interval={0} tickLine={false} />
            <Tooltip formatter={(value) => [`${value}개`, "판매 수"]} />
            <Bar
              dataKey="count"
              fill={CHART_COLOR}
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
            >
              {/* 막대 위에 숫자 표시 */}
              <LabelList dataKey="count" position="top" fontSize={10} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// 가운데 칸 : 2 × 2 로 차트 4개
export default function MenuTypeCharts({ data }: { data: MenuTypeStats }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-4">
      <MiniBarChart title={`빵 (${data.bread.length}종)`} items={data.bread} />
      <MiniBarChart
        title={`음료 (${data.drink.length}종)`}
        items={data.drink}
      />
      <MiniBarChart
        title={`사이드 (${data.side.length}종)`}
        items={data.side}
      />
      <MiniBarChart
        title={`토핑 (${data.topping.length}종)`}
        items={data.topping}
      />
    </div>
  );
}
