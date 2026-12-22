// 카드가 받을 값들의 모양
type SummaryCardProps = {
  label: string; // 카드 제목 (예: "회원 수")
  value: number; // 숫자
  unit: string; // 단위 (예: "명")
  sub: string; // 아래 설명 (예: "전체 회원")
};

// 요약 카드 하나
export default function SummaryCard({
  label,
  value,
  unit,
  sub,
}: SummaryCardProps) {
  return (
    <div className="rounded-lg border border-gray-300 bg-white p-5">
      {/* 제목 : 서브 텍스트 16 */}
      <p className="text-base text-gray-600">{label}</p>

      {/* 숫자 : 메인 텍스트 20 Bold */}
      <p className="mt-2 text-xl font-bold">
        {value.toLocaleString("ko-KR")}
        <span className="ml-0.5 text-base font-medium">{unit}</span>
      </p>

      {/* 설명 : 14 */}
      <p className="mt-1 text-sm text-gray-500">{sub}</p>
    </div>
  );
}
