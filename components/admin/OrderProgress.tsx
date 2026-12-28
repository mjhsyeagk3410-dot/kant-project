const STEPS = ["결제완료", "배송중", "배송완료"];

// 주문 진행 표시 : 결제완료 ─ 배송중 ─ 배송완료 (아래에 그 상태가 된 시각)
// times : 상태 → 시각 글자 (예 : { 결제완료: "26.12.28 11:21" })
export default function OrderProgress({
  status,
  times,
}: {
  status: string;
  times: Record<string, string | undefined>;
}) {
  // 취소된 주문은 진행 표시 대신 회색 배지
  if (status === "취소") {
    return (
      <div className="flex items-center gap-4">
        <span className="rounded-full bg-gray-200 px-5 py-2 text-base font-bold text-gray-600">
          취소됨
        </span>
        <span className="text-sm text-gray-500">{times["취소"] ?? "-"}</span>
      </div>
    );
  }

  const current = STEPS.indexOf(status); // 지금 몇 번째 단계인지 (0부터)

  return (
    <ol className="flex">
      {STEPS.map((step, index) => {
        const done = index < current || status === "배송완료"; // 끝난 단계
        const active = index === current && !done; // 지금 단계

        return (
          <li key={step} className="relative flex-1 text-center">
            {/* 앞 단계와 이어지는 선 */}
            {index > 0 && (
              <span
                className={`absolute top-3.5 right-1/2 h-[3px] w-full ${
                  index <= current ? "bg-[#8D262F]" : "bg-gray-300"
                }`}
              />
            )}
            {/* 동그라미 (z-10 : 선보다 앞에 그림) */}
            <span
              className={`relative z-10 mx-auto flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold ${
                done || active
                  ? "border-[#8D262F] bg-[#8D262F] text-white"
                  : "border-gray-300 bg-white"
              }`}
            >
              {done && "✓"}
              {active && <span className="h-2.5 w-2.5 rounded-full bg-white" />}
            </span>
            <p
              className={`mt-2 text-base ${
                active
                  ? "font-bold text-[#8D262F]"
                  : done
                    ? ""
                    : "text-gray-400"
              }`}
            >
              {step}
            </p>
            {/* 아직 안 온 단계는 시각을 비움 (상태를 되돌린 경우 예전 시각이 남지 않게) */}
            <p className="mt-1 text-sm text-gray-500">
              {index <= current ? (times[step] ?? "-") : "-"}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
