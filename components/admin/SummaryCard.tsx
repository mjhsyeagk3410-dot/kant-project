// 카드가 받을 값들의 모양 (props 타입)
type SummaryCardProps = {
  label: string; // 카드 제목 (ex. "회원 수")
  value: number; // 큰 숫자 (ex. 128)
  unit: string; // 단위 (ex. "명")
  sub: string; // 아래 작은 설명 (ex. "전체 회원")
};

// 요약 카드 하나
export default function SummaryCard({
  label,
  value,
  unit,
  sub,
}: SummaryCardProps) {
  return (
    <div className="rounded-lg border p-4">
      {/* 제목 */}
      <p className="text-xs text-gray-500">{label}</p>

      {/* 3자리 쉼표 */}
      <p className="mt-1 text-2xl font-bold">
        {value.toLocaleString("ko-KR")}
        <span className="ml-0.5 text-sm font-medium">{unit}</span>
      </p>

      {/* 아래 설명 */}
      <p className="mt-1 text-xs text-gray-500">{sub}</p>
    </div>
  );
}
