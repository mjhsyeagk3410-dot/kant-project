// 카드가 받을 값들의 모양
type SummaryCardProps = {
  label: string; // 카드 제목 (예: "회원 수")
  value: number; // 숫자
  unit: string; // 단위 (예: "명")
  sub: string; // 아래 설명 (예: "전체 회원")
  diff?: number | null; // 어제보다 늘거나 준 수 (있으면 sub 대신 표시)
  empty?: boolean; // 데이터가 하나도 없는지 (true 면 회색 숫자 + 안내 문구)
};

// 어제 대비 : 늘면 초록 ▲, 줄면 빨강 ▼, 같으면 회색
function DiffText({ diff, unit }: { diff: number; unit: string }) {
  if (diff === 0) {
    return <p className="mt-1 text-sm text-gray-500">변동 없음 (어제 대비)</p>;
  }

  return (
    <p
      className={`mt-1 text-sm ${diff > 0 ? "text-[#1E9E4A]" : "text-[#D93838]"}`}
    >
      {diff > 0 ? "▲" : "▼"} {Math.abs(diff).toLocaleString("ko-KR")}
      {unit} (어제 대비)
    </p>
  );
}

// 요약 카드 하나
export default function SummaryCard({
  label,
  value,
  unit,
  sub,
  diff,
  empty = false,
}: SummaryCardProps) {
  return (
    <div className="rounded-lg border border-gray-300 bg-white p-5">
      {/* 제목 : 서브 텍스트 16 */}
      <p className="text-base text-gray-600">{label}</p>

      {/* 숫자 : 메인 텍스트 20 Bold */}
      <p className={`mt-2 text-xl font-bold ${empty ? "text-[#999]" : ""}`}>
        {value.toLocaleString("ko-KR")}
        <span className="ml-0.5 text-base font-medium">{unit}</span>
      </p>

      {/* 설명 : 14 (데이터 없음 → 안내 문구, diff 가 있으면 어제 대비) */}
      {empty ? (
        <p className="mt-1 text-sm text-[#999]">아직 데이터가 없어요</p>
      ) : diff == null ? (
        <p className="mt-1 text-sm text-gray-500">{sub}</p>
      ) : (
        <DiffText diff={diff} unit={unit} />
      )}
    </div>
  );
}
